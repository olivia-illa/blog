{ ... }:
{
  # The deployment machine uses root over SSH for nix copy and activation.
  services.openssh = {
    authorizedKeysInHomedir = false;
    openFirewall = true;
    settings = {
      AllowUsers = [ "root" ];
      AuthenticationMethods = "publickey";
      DisableForwarding = true;
      LoginGraceTime = 30;
      MaxStartups = "10:30:40";
    };
  };
  networking.firewall.enable = true;
  nix.settings.allowed-users = [ "root" ];
  boot.kernel.sysctl = {
    "kernel.kptr_restrict" = 2;
    "kernel.dmesg_restrict" = 1;
    "kernel.yama.ptrace_scope" = 2;
    "kernel.unprivileged_bpf_disabled" = 1;
    "net.ipv4.conf.all.accept_redirects" = 0;
    "net.ipv4.conf.default.accept_redirects" = 0;
    "net.ipv4.conf.all.send_redirects" = 0;
    "net.ipv4.conf.default.send_redirects" = 0;
    "net.ipv6.conf.all.accept_redirects" = 0;
    "net.ipv6.conf.default.accept_redirects" = 0;
  };

  systemd.services.goatcounter.serviceConfig = {
    UMask = "0077";
    CapabilityBoundingSet = "";
    PrivateDevices = true;
    ProtectHome = true;
    ProtectKernelTunables = true;
    ProtectKernelModules = true;
    ProtectKernelLogs = true;
    ProtectControlGroups = true;
    ProtectProc = "invisible";
    RestrictNamespaces = true;
    RestrictAddressFamilies = [ "AF_UNIX" "AF_INET" "AF_INET6" ];
    LockPersonality = true;
    MemoryDenyWriteExecute = true;
  };

  systemd.services.making-utter-sense-apples.serviceConfig = {
    IPAddressDeny = "any";
    IPAddressAllow = "localhost";
  };
}
