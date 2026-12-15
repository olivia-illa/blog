{
  description = "Making Utter Sense - Jekyll blog, local preview and Hetzner server";

  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixpkgs-unstable";

  # Keep the server on stable while the Jekyll gems use the preview pin.
  inputs.serverNixpkgs.url = "github:NixOS/nixpkgs/nixos-26.05";

  outputs = { self, nixpkgs, serverNixpkgs }:
    let
      systems = [ "x86_64-linux" "aarch64-linux" "x86_64-darwin" "aarch64-darwin" ];
      forAllSystems = f: nixpkgs.lib.genAttrs systems (system: f nixpkgs.legacyPackages.${system});
    in
    {
      # Server deployment: see nixos-module.nix.
      nixosModules.default = import ./nixos-module.nix self;

      nixosConfigurations.hetz = serverNixpkgs.lib.nixosSystem {
        system = "x86_64-linux";
        modules = [
          ./hetzner/hardware-configuration.nix
          ./hetzner/configuration.nix
          ./hetzner/hardening.nix
          ./hetzner/nginx.nix
          self.nixosModules.default
        ];
      };

      packages = forAllSystems (pkgs:
        let
          # The exact gems from Gemfile.lock, built by Nix. Regenerate
          # gemset.nix with `nix run .#bundix` after changing the Gemfile.
          gems = pkgs.bundlerEnv {
            name = "making-utter-sense-gems";
            ruby = pkgs.ruby;
            gemdir = ./.;
          };

          # jekyll-last-modified-at shells out to git, so keep it on PATH.
          preview = pkgs.writeShellApplication {
            name = "preview";
            runtimeInputs = [ gems gems.wrappedRuby pkgs.git ];
            text = ''
              echo "Starting 'Making Utter Sense' local preview..."
              echo "------------------------------------------------"
              echo "URL: http://localhost:4000/"
              echo "------------------------------------------------"
              exec jekyll serve --watch --livereload "$@"
            '';
          };

          build = pkgs.writeShellApplication {
            name = "build";
            runtimeInputs = [ gems gems.wrappedRuby pkgs.git ];
            text = ''
              exec jekyll build "$@"
            '';
          };
          # The apple reaction API (api/), run by nixos-module.nix.
          apples = pkgs.buildGoModule {
            pname = "making-utter-sense-apples";
            version = "0.1.0";
            src = ./api;
            vendorHash = "sha256-yb9ons1/UroR33G4qvWTaBUS2LsYcdHWsEhAZHJQ2Kw=";
            env.CGO_ENABLED = 0;
            ldflags = [ "-s" "-w" ];
            meta.mainProgram = "apples";
          };
        in
        {
          inherit gems preview build apples;
          default = preview;
        });

      apps = forAllSystems (pkgs: {
        default = { type = "app"; program = "${self.packages.${pkgs.stdenv.hostPlatform.system}.preview}/bin/preview"; };
        preview = { type = "app"; program = "${self.packages.${pkgs.stdenv.hostPlatform.system}.preview}/bin/preview"; };
        build = { type = "app"; program = "${self.packages.${pkgs.stdenv.hostPlatform.system}.build}/bin/build"; };
        bundix = { type = "app"; program = "${pkgs.bundix}/bin/bundix"; };
      });

      devShells = forAllSystems (pkgs: {
        default = pkgs.mkShell {
          packages = with pkgs; [
            self.packages.${pkgs.stdenv.hostPlatform.system}.gems
            self.packages.${pkgs.stdenv.hostPlatform.system}.gems.wrappedRuby
            bundix
            git
          ];
        };
      });
    };
}
