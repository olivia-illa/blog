#!/usr/bin/env bash
# Build the system locally, copy the closure to the server, activate it.
#
#   ./deploy.sh          # activate without touching the bootloader (reboot reverts)
#   ./deploy.sh switch   # activate and make it the boot default
#
# The server never evaluates or builds anything; it only receives store paths.
set -euo pipefail
# Use the working tree so Nix sees the two ignored host files.
cd "$(dirname "$0")/.."

host=${HOST:-hetz}
action=${1:-test}
case "$action" in
  test|switch|boot) ;;
  *) echo "Usage: $0 [test|switch|boot]" >&2; exit 2 ;;
esac

system=$(nix build --builders '' --no-link --print-out-paths "path:.#nixosConfigurations.hetz.config.system.build.toplevel")
echo "built $system"

nix copy --to "ssh://$host" "$system"

if [ "$action" = switch ] || [ "$action" = boot ]; then
  ssh "$host" "nix-env -p /nix/var/nix/profiles/system --set $system"
fi
ssh "$host" "$system/bin/switch-to-configuration $action"
