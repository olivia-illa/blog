#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
host=${HOST:-hetz}

usage() {
  echo "Usage: $0 [--force | --local]"
  echo "Default: refresh from GitHub. --force rebuilds GitHub even if unchanged."
  echo "--local publishes tracked working files, including staged new files."
}

if (( $# > 1 )); then usage >&2; exit 2; fi
case ${1-} in
  "") mode=refresh ;;
  --force) mode=force ;;
  --local) mode=local ;;
  -h|--help) usage; exit 0 ;;
  *) usage >&2; exit 2 ;;
esac

if [[ $mode == local ]]; then
  # Use a disposable index and ref. Only HEAD and its ancestors enter the bundle.
  temp=$(mktemp -d)
  trap 'rm -rf -- "$temp"' EXIT
  git clone --quiet --shared --no-checkout -- . "$temp/repo"
  snapshot() {
    git --git-dir="$temp/repo/.git" --work-tree="$PWD" "$@"
  }
  staged=$(git write-tree)
  snapshot read-tree "$staged"
  snapshot add -u -- .
  tree=$(snapshot write-tree)
  if [[ $tree != "$(snapshot rev-parse 'HEAD^{tree}')" ]]; then
    commit=$(snapshot -c user.name=Deployment -c user.email=deploy@localhost \
      commit-tree "$tree" -p HEAD -m "Local blog snapshot")
    snapshot update-ref HEAD "$commit"
  fi
  echo "Publishing local snapshot $(snapshot rev-parse --short HEAD) to $host"
  snapshot bundle create "$temp/site.bundle" HEAD
  ssh -- "$host" '
    set -eu
    dir=/run/making-utter-sense-upload
    install -d -m 0750 -g making-utter-sense "$dir"
    exec 9>"$dir/lock"
    flock 9
    file=$dir/site.bundle
    trap "rm -f $file" EXIT
    umask 027
    cat > "$file"
    chgrp making-utter-sense "$file"
    systemctl start making-utter-sense-local.service
    readlink /var/lib/making-utter-sense/current
  ' < "$temp/site.bundle"
else
  ssh -- "$host" "systemctl start making-utter-sense-$mode.service && readlink /var/lib/making-utter-sense/current"
fi
