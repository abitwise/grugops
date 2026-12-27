#!/usr/bin/env bash
# Runs one command on the repository's tracked and staged content only, and returns that command's exit code.
#
# Why this exists: the repository root holds an untracked file of the user. It makes three guards (check-banned-claims,
# check-public-docs-vocabulary and check-state-paths) exit 1 in the working tree, although the tracked content is
# clean. A clone holds no untracked file, so a guard run there reads only what is committed, staged or changed in a
# tracked file. A new file is seen only after `git add <file>`.
#
#   bash 51-clean-check.sh <command> [<argument>...]
#   bash 51-clean-check.sh --at <commit> <command> [<argument>...]
#
# Exit code: the one of the command, or 2 when the clone could not be made or the arguments are wrong.
set -u

fail() {
  echo "51-clean-check: $1" >&2
  exit 2
}

repo=$(git -C "$(dirname "${BASH_SOURCE[0]}")" rev-parse --show-toplevel) || fail "not inside a git repository"

commit=""
if [ "${1:-}" = "--at" ]; then
  [ $# -ge 2 ] || fail "--at needs a commit"
  commit=$(git -C "$repo" rev-parse --verify --quiet "$2^{commit}") || fail "no such commit: $2"
  shift 2
fi
[ $# -ge 1 ] || fail "no command given"

if [ -z "$commit" ]; then
  # `git stash create` writes a commit object only: no file, no index entry and no stash list entry changes. It prints
  # nothing when the tracked content equals HEAD.
  commit=$(git -C "$repo" stash create) || fail "git stash create failed"
  [ -n "$commit" ] || commit=$(git -C "$repo" rev-parse HEAD) || fail "no HEAD commit"
fi

base=/var/tmp/grugops-w51
mkdir -p "$base" || fail "cannot make $base"
work=$(mktemp -d "$base/clean-check.XXXXXX") || fail "cannot make a folder under $base"
trap 'rm -rf -- "$work"' EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

clone="$work/clone"
git clone --quiet --shared --no-checkout "$repo" "$clone" || fail "git clone failed"
git -C "$clone" checkout --quiet --detach "$commit" || fail "cannot check out $commit"
if [ -d "$repo/node_modules" ]; then
  # check-state-paths exits 2 on a linked node_modules folder that git lists, and the pattern `node_modules/` in
  # .gitignore does not match a link, so the clone excludes it by name.
  mkdir -p "$clone/.git/info" || fail "cannot make the clone's info folder"
  echo "/node_modules" >>"$clone/.git/info/exclude" || fail "cannot write the clone's exclude file"
  ln -s "$repo/node_modules" "$clone/node_modules" || fail "cannot link node_modules"
fi

(cd "$clone" && "$@")
exit $?
