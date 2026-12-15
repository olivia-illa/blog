# Minimal server. Everything is built locally and copied over (see deploy.sh),
# so the server needs no channels, no compilers and no docs.
{ lib, ... }:
{
  networking.hostName = "hetz";
  time.timeZone = "UTC";

  services.openssh = {
    enable = true;
    settings = {
      PasswordAuthentication = false;
      KbdInteractiveAuthentication = false;
      PermitRootLogin = "prohibit-password";
    };
  };
  users.users.root.openssh.authorizedKeys.keys = [
    # Daniel
    "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIJzsp/fXN9dHPHnkgrMSG6U8N00O13u1HAoYsJ9f3lzX zoid@pop-os"
    "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOOMdHkEu2Fw4WCqZPJCh64LaKhPhDTcOaH4uH87tOIw zoid@think-nix"
    # Allie
    "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIBi1RROcbn4PbhbgNsby3zEwA18VSIe/byG+8qY0rtOc allie-blog-deploy"
  ];

  # ~1 GB RAM
  zramSwap.enable = true;
  boot.tmp.cleanOnBoot = true;

  # Keep the closure and disk use small
  documentation.enable = false;
  documentation.man.enable = false;
  documentation.nixos.enable = false;
  environment.defaultPackages = lib.mkForce [ ];
  programs.command-not-found.enable = false;
  fonts.fontconfig.enable = false;
  xdg.icons.enable = false;
  xdg.mime.enable = false;
  xdg.sounds.enable = false;
  services.journald.extraConfig = "SystemMaxUse=100M";

  # Nix is only needed to receive closures from the build machine.
  # No nixos-rebuild (pulls in python) and no copy of the nixpkgs source.
  system.disableInstallerTools = true;
  nixpkgs.flake.setNixPath = false;
  nixpkgs.flake.setFlakeRegistry = false;
  nix.channel.enable = false;
  nix.settings = {
    experimental-features = [ "nix-command" "flakes" ];
    auto-optimise-store = true;
    trusted-users = [ "root" ];
  };
  nix.gc = {
    automatic = true;
    dates = "weekly";
    options = "--delete-older-than 14d";
  };

  # Workaround for https://github.com/NixOS/nix/issues/8502 (from nixos-infect)
  services.logrotate.checkConfig = false;

  # Was installed as 23.11 by nixos-infect; do not change.
  system.stateVersion = "23.11";
}
