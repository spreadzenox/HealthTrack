#!/usr/bin/env bash
# Heures de Mac d'une période (CI-ECO-HEURES) : durées des jobs macOS de ios-build, ios-testflight et
# ios-face-models, par jour (heure de Paris) et par origine (PR, soir, lancement manuel).
# Usage : journal/outils/heures-mac.sh 2026-11-23 2026-11-29   (dates de début et de fin, incluses)
# Lit seulement l'API GitHub (gh api, REST) ; rien n'est écrit dans le dépôt.
set -euo pipefail
FROM=${1:?date de début AAAA-MM-JJ}; TO=${2:?date de fin AAAA-MM-JJ}
R=repos/spreadzenox/HealthTrack
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
# La veille en UTC aussi : un job lancé après 23:00 UTC compte pour le jour suivant à Paris.
START=$(date -u -d "$FROM -1 day" +%F)
for wf in ios-build.yml ios-testflight.yml ios-face-models.yml; do
  gh api "$R/actions/workflows/$wf/runs?created=$START..$TO&per_page=100" --paginate \
    --jq '.workflow_runs[]|"\(.id) \(.event)"'
done > "$TMP/runs"
# Jobs par exécution, 8 requêtes à la fois.
xargs -P 8 -L 1 bash -c 'gh api "'"$R"'/actions/runs/$0/jobs?per_page=100" --jq ".jobs[]|select(.labels|tostring|test(\"macos\"))|select(.started_at!=null and .completed_at!=null)|\"$1 \(.started_at) \(.completed_at)\""' \
  < "$TMP/runs" > "$TMP/jobs"
python3 - "$FROM" "$TO" "$TMP/jobs" <<'PY'
import sys
from datetime import datetime, timedelta
from collections import defaultdict
from zoneinfo import ZoneInfo
frm, to, path = sys.argv[1:]
paris = ZoneInfo("Europe/Paris")
p = lambda s: datetime.strptime(s, "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=ZoneInfo("UTC"))
noms = {"pull_request": "builds de PR", "schedule": "soir et TestFlight", "workflow_dispatch": "lancements manuels", "push": "builds de main"}
jour, orig, nb, tot = defaultdict(float), defaultdict(float), defaultdict(int), 0.0
for ligne in open(path):
    ev, a, b = ligne.split()
    j = p(a).astimezone(paris).date().isoformat()
    if not (frm <= j <= to):
        continue
    h = (p(b) - p(a)).total_seconds() / 3600
    jour[j] += h; orig[ev] += h; nb[ev] += 1; tot += h
for j in sorted(jour):
    print(f"{j} : {jour[j]:.1f} h")
for ev in sorted(orig, key=orig.get, reverse=True):
    print(f"{noms.get(ev, ev)} : {orig[ev]:.1f} h ({nb[ev]} jobs)")
print(f"total : {tot:.1f} h sur {len(jour)} jours, {tot / max(len(jour), 1):.1f} h par jour (cible 3 h)")
PY
