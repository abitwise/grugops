#!/usr/bin/env bash
# Exit 0 when the CPU is at or below 80 C and no grugops vitest runs. Waits up to 30 min (or $1 seconds).
# Exit 75: still too hot or a grugops vitest still runs. Exit 70: temperature not readable.
limit=80000; max=${1:-1800}; start=$SECONDS; f=
for h in /sys/class/hwmon/hwmon*; do [ "$(cat "$h/name" 2>/dev/null)" = k10temp ] && f=$h/temp1_input; done
[ -r "$f" ] || { echo "heat-gate: CPU temperature not readable"; exit 70; }
while :; do
  t=$(cat "$f") || exit 70; own=
  for p in $(pgrep -f 'node .*vitest'); do
    case "$(readlink /proc/$p/exe 2>/dev/null)" in */node) ;; *) continue;; esac  # skip a shell whose command line only names vitest
    case "$(readlink /proc/$p/cwd 2>/dev/null)" in /home/olger/projects/public/grugops*|/var/tmp/grugops-w51*) own="$own $p";; esac
  done
  if [ "$t" -le $limit ] && [ -z "$own" ]; then echo "heat-gate: ok, CPU $((t/1000)) C"; exit 0; fi
  if [ $((SECONDS-start)) -ge "$max" ]; then echo "heat-gate: gave up, CPU $((t/1000)) C, grugops vitest pids:${own:- none}"; exit 75; fi
  sleep 15
done
