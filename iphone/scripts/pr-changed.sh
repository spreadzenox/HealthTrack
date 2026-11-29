#!/usr/bin/env bash
# CI économe (CI-ECO-JOURNAL, 29/11) : sur une PR prête, le build macOS ne repart que si le code concerné a changé
# depuis le dernier build iOS réussi de la même PR. Un compte rendu poussé en fin de PR (journal/ seul) ne relance plus
# une heure de Mac : le build vert du même code reste celui qui compte. Aucun check n'est rendu facultatif.
#   scripts/pr-changed.sh <fichier du workflow, ex. ios-build.yml> <nom du job macOS> <pathspec git>...
# Besoin : GH_TOKEN (actions: read), GITHUB_REPOSITORY, HEAD_REF (branche de la PR), HEAD_SHA (son dernier commit), et
# un dépôt cloné avec son historique (fetch-depth: 0). Écrit « changed=oui|non » dans $GITHUB_OUTPUT (ou sur la sortie
# standard hors CI). Dans le doute (pas de build réussi, commit introuvable après un force-push, API en panne) : oui.
set -euo pipefail
WORKFLOW="$1"; JOB="$2"; shift 2
out() { echo "changed=$1"; [ -z "${GITHUB_OUTPUT:-}" ] || echo "changed=$1" >> "$GITHUB_OUTPUT"; echo "$2"; }

: "${HEAD_REF:?}" "${HEAD_SHA:?}" "${GITHUB_REPOSITORY:?}"

# Exécutions réussies du workflow sur cette branche, les plus récentes d'abord. Une exécution « réussie » peut avoir
# sauté le job macOS (brouillon, ou déjà ce script) : seule compte celle où il a vraiment tourné et réussi.
RUNS="$(gh api "repos/$GITHUB_REPOSITORY/actions/workflows/$WORKFLOW/runs?branch=$HEAD_REF&event=pull_request&status=success&per_page=10" \
  --jq '.workflow_runs[] | "\(.id) \(.head_sha)"' 2>/dev/null || true)"
LAST=""
while read -r ID SHA; do
  [ -n "${ID:-}" ] || continue
  OK="$(gh api "repos/$GITHUB_REPOSITORY/actions/runs/$ID/jobs?per_page=50" \
    --jq "[.jobs[] | select(.name == \"$JOB\" and .conclusion == \"success\")] | length" 2>/dev/null || echo 0)"
  if [ "$OK" != 0 ]; then LAST="$SHA"; break; fi
done <<< "$RUNS"

if [ -z "$LAST" ]; then out oui "Aucun build iOS réussi sur cette PR : build fait"; exit 0; fi
if ! git cat-file -e "$LAST^{commit}" 2>/dev/null || ! git cat-file -e "$HEAD_SHA^{commit}" 2>/dev/null; then
  out oui "Commit ${LAST::7} introuvable (historique réécrit ?) : build fait"; exit 0
fi
CHANGED="$(git diff --no-renames --name-only "$LAST" "$HEAD_SHA" -- "$@" | head -20)"
if [ -n "$CHANGED" ]; then
  out oui "Changé depuis ${LAST::7} (dernier build iOS réussi de la PR) :"$'\n'"$CHANGED"
else
  out non "Rien de concerné n'a changé depuis ${LAST::7}, déjà construit et vert : build macOS sauté"
fi
