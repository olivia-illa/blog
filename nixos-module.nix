# NixOS module: builds the blog from git on the server and serves it.
#
# The site is not built inside a Nix derivation on purpose: the
# last-modified dates (jekyll-last-modified-at, _plugins/catalogue_edit_date.rb)
# come from `git log`, and Nix sources have no .git. So Nix provides the
# pinned Jekyll toolchain, and a systemd timer clones the repo, builds it into
# /var/lib/<stateDir>/releases/<build-key> and atomically points `current` at it.
#
# Usage in a host flake:
#   inputs.blog.url = "github:olivia-illa/blog";
#   imports = [ inputs.blog.nixosModules.default ];
#   services.making-utter-sense.enable = true;
self:
{ config, lib, pkgs, ... }:
let
  cfg = config.services.making-utter-sense;
  mirror = "/var/lib/making-utter-sense-fetch";
  sandbox = {
    Type = "oneshot";
    UMask = "0022";
    NoNewPrivileges = true;
    PrivateTmp = true;
    PrivateDevices = true;
    ProtectSystem = "strict";
    ProtectHome = true;
    ProtectKernelTunables = true;
    ProtectKernelModules = true;
    ProtectKernelLogs = true;
    ProtectControlGroups = true;
    ProtectProc = "invisible";
    RestrictNamespaces = true;
    RestrictRealtime = true;
    LockPersonality = true;
    CapabilityBoundingSet = "";
    TimeoutStartSec = "5min";
    TasksMax = 128;
    InaccessiblePaths = [ "-/nix/var/nix/daemon-socket" ];
  };
  stateDir = "/var/lib/making-utter-sense";
  buildService = mode: {
    description = "Build the Making Utter Sense blog from git";
    requires = lib.optional (mode != "local") "making-utter-sense-fetch.service";
    after = [ "making-utter-sense-fetch.service" ];
    path = [ pkgs.git pkgs.coreutils pkgs.findutils pkgs.util-linux cfg.package ];
    environment = {
      MODE = mode;
      LANG = "C.UTF-8"; # Jekyll fails on non-ASCII content without a UTF-8 locale
      JEKYLL_ENV = "production";
    };
    serviceConfig = sandbox // {
      PrivateNetwork = true;
      RestrictAddressFamilies = [ "AF_UNIX" ];
      User = "making-utter-sense";
      Group = "making-utter-sense";
      StateDirectory = "making-utter-sense";
      StateDirectoryMode = "0755"; # the web server needs to read it
      WorkingDirectory = stateDir;
    };
    script = ''
      set -euo pipefail
      # Serialize timer, refresh, force and local publication.
      exec 9> .publish.lock
      flock 9
      git init --quiet src
      git -C src -c safe.directory=${mirror} fetch --quiet --no-tags ${mirror} refs/heads/published
      git -C src reset --hard --quiet FETCH_HEAD
      rev=$(git -C src rev-parse --short=12 HEAD)

      # Jekyll's Advent output depends on Taipei time as well as the commit.
      # Keep the key stable before Dec 1 and after the final window opens.
      advent_day=$(TZ=Asia/Taipei date -d '21 hours ago' +%Y%m%d)
      build_key="$rev"
      if [ "$advent_day" -ge 20261201 ]; then
        if [ "$advent_day" -gt 20261224 ]; then
          advent_day=20261224
        fi
        build_key="$rev-advent-$advent_day"
      fi
      live=$(readlink current 2>/dev/null || true)
      case "$MODE:$live" in
        auto:releases/$build_key-local-*|auto:releases/$build_key|auto:releases/$build_key-github-*|\
        refresh:releases/$build_key|refresh:releases/$build_key-github-*)
          echo "Already current: $live"
          exit 0 ;;
      esac

      source=src
      origin=github
      if [ "$MODE" = local ]; then
        source=$(mktemp -d)
        git init --quiet "$source"
        git -C "$source" fetch --quiet --no-tags /run/making-utter-sense-upload/site.bundle HEAD
        git -C "$source" reset --hard --quiet FETCH_HEAD
        origin=local
      fi

      # A failed rebuild must never modify the live release, even on --force.
      mkdir -p releases
      release=$(mktemp -d "releases/$build_key-$origin-XXXXXXXX")
      trap 'rm -rf -- "$release"' EXIT
      build --source "$source" --destination "$release"
      test -s "$release/index.html"
      if [ -n "$(find "$release" -type l -print -quit)" ]; then
        echo "Refusing to publish symlinks" >&2
        exit 1
      fi
      chmod 0755 "$release"
      ln -sfnT "$release" current.tmp
      trap - EXIT
      mv -T current.tmp current
      echo "Published $release"

      # Drop old builds, never the live one.
      ls -1dt releases/* | { grep -Fvx "$release" || true; } \
        | tail -n +${toString cfg.keepReleases} | xargs -r rm -rf
    '';
  };
in
{
  options.services.making-utter-sense = {
    enable = lib.mkEnableOption "the Making Utter Sense blog";

    domain = lib.mkOption {
      type = lib.types.str;
      default = "oliviailla.blog";
      description = "Domain Caddy serves the blog on (HTTPS certificate is obtained automatically).";
    };

    repo = lib.mkOption {
      type = lib.types.str;
      default = "https://github.com/olivia-illa/blog.git";
      description = "Git URL the server clones and builds from.";
    };

    branch = lib.mkOption {
      type = lib.types.str;
      default = "main";
      description = "Branch to build.";
    };

    interval = lib.mkOption {
      type = lib.types.str;
      default = "5m";
      description = "How often to check the repo for new commits (systemd time span).";
    };

    keepReleases = lib.mkOption {
      type = lib.types.ints.positive;
      default = 3;
      description = "Number of past builds to keep in the releases directory.";
    };

    package = lib.mkOption {
      type = lib.types.package;
      default = self.packages.${pkgs.stdenv.hostPlatform.system}.build;
      defaultText = lib.literalExpression "blog.packages.\${system}.build";
      description = "The `build` wrapper (Jekyll with the blog's gems).";
    };

    apples = {
      # Listens on localhost; route `/api/` of the blog's domain to it
      # (done automatically when `caddy` is on).
      enable = lib.mkEnableOption "the apple reaction API that stores 🍏/🍎/🥧 votes so everyone sees the counts";

      port = lib.mkOption {
        type = lib.types.port;
        default = 8090;
        description = "Localhost port the apple API listens on.";
      };

      package = lib.mkOption {
        type = lib.types.package;
        default = self.packages.${pkgs.stdenv.hostPlatform.system}.apples;
        defaultText = lib.literalExpression "blog.packages.\${system}.apples";
        description = "The apple API package.";
      };
    };

    caddy = lib.mkOption {
      type = lib.types.bool;
      default = true;
      description = ''
        Serve the site with Caddy and open ports 80/443. Disable to serve
        `${stateDir}/current` with a web server of your choice.
      '';
    };
  };

  config = lib.mkIf cfg.enable {
    users.users.making-utter-sense = {
      isSystemUser = true;
      group = "making-utter-sense";
    };
    users.groups.making-utter-sense = { };

    # Only Git needs network access. Plugins cannot write to the mirror.
    users.users.making-utter-sense-fetch = {
      isSystemUser = true;
      group = "making-utter-sense-fetch";
    };
    users.groups.making-utter-sense-fetch = { };
    systemd.services.making-utter-sense-fetch = {
      description = "Fetch the blog branch from GitHub";
      wants = [ "network-online.target" ];
      after = [ "network-online.target" ];
      path = [ pkgs.git ];
      serviceConfig = sandbox // {
        User = "making-utter-sense-fetch";
        StateDirectory = "making-utter-sense-fetch";
        WorkingDirectory = mirror;
        RestrictAddressFamilies = [ "AF_UNIX" "AF_INET" "AF_INET6" ];
      };
      script = ''
        set -euo pipefail
        git init --bare --quiet
        git fetch --quiet --no-tags -- ${lib.escapeShellArg cfg.repo} \
          ${lib.escapeShellArg ("+refs/heads/" + cfg.branch + ":refs/heads/published")}
      '';
    };

    systemd.services.making-utter-sense-build = buildService "auto";
    systemd.services.making-utter-sense-refresh = buildService "refresh";
    systemd.services.making-utter-sense-force = buildService "force";
    systemd.services.making-utter-sense-local = buildService "local";

    systemd.timers.making-utter-sense-build = {
      wantedBy = [ "timers.target" ];
      timerConfig = {
        OnBootSec = "1m";
        OnUnitActiveSec = cfg.interval;
        OnCalendar = "2026-12-01..24 21:00:00 Asia/Taipei";
        AccuracySec = "1s";
        Persistent = true;
      };
    };

    # Votes live in their own state directory (/var/lib/making-utter-sense-apples),
    # separate from the rebuilt site. Only pages present in the built site
    # can be voted on.
    systemd.services.making-utter-sense-apples = lib.mkIf cfg.apples.enable {
      description = "Making Utter Sense apple reaction API";
      wantedBy = [ "multi-user.target" ];
      after = [ "network.target" ];
      serviceConfig = {
        ExecStart = lib.escapeShellArgs [
          (lib.getExe cfg.apples.package)
          "-listen" "127.0.0.1:${toString cfg.apples.port}"
          "-db" "%S/making-utter-sense-apples/apples.sqlite3"
          "-site" "${stateDir}/current"
        ];
        DynamicUser = true;
        StateDirectory = "making-utter-sense-apples";
        Restart = "on-failure";
        UMask = "0077";
        CapabilityBoundingSet = "";
        LockPersonality = true;
        MemoryDenyWriteExecute = true;
        PrivateDevices = true;
        ProcSubset = "pid";
        ProtectClock = true;
        ProtectControlGroups = true;
        ProtectHostname = true;
        ProtectKernelLogs = true;
        ProtectKernelModules = true;
        ProtectKernelTunables = true;
        ProtectProc = "invisible";
        RestrictAddressFamilies = [ "AF_INET" "AF_INET6" ];
        RestrictNamespaces = true;
        RestrictRealtime = true;
        SystemCallArchitectures = "native";
        SystemCallFilter = [ "@system-service" "~@privileged" ];
      };
    };

    services.caddy = lib.mkIf cfg.caddy {
      enable = true;
      virtualHosts.${cfg.domain}.extraConfig = ''
        encode zstd gzip
      '' + lib.optionalString cfg.apples.enable ''
        handle /api/* {
          reverse_proxy 127.0.0.1:${toString cfg.apples.port}
        }
      '' + ''
        handle {
          root * ${stateDir}/current
          file_server
        }
      '';
    };

    networking.firewall.allowedTCPPorts = lib.mkIf cfg.caddy [ 80 443 ];
  };
}
