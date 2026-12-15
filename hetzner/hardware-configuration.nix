# Ported from /etc/nixos on hetz (Hetzner Cloud CX, converted from Fedora via
# nixos-infect). Keep the boot/disk layout exactly as-is or it won't boot.
{ modulesPath, ... }:
{
  imports = [ (modulesPath + "/profiles/qemu-guest.nix") ];

  boot.loader = {
    efi.efiSysMountPoint = "/boot/efi";
    grub = {
      efiSupport = true;
      efiInstallAsRemovable = true;
      device = "nodev";
      configurationLimit = 5;
    };
  };
  fileSystems."/boot/efi" = { device = "/dev/disk/by-uuid/4E72-9EDC"; fsType = "vfat"; };
  fileSystems."/" = { device = "/dev/sda1"; fsType = "ext4"; };

  boot.initrd.availableKernelModules = [ "ata_piix" "uhci_hcd" "xen_blkfront" "vmw_pvscsi" ];
  boot.initrd.kernelModules = [ "nvme" ];

  # IPv4 comes from DHCP. Hetzner Cloud IPv6 is static.
  networking.interfaces.enp1s0.ipv6.addresses = [
    { address = "2a01:4ff:2f0:378e::1"; prefixLength = 64; }
  ];
  networking.defaultGateway6 = { address = "fe80::1"; interface = "enp1s0"; };
}
