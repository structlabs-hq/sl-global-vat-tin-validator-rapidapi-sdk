#!/usr/bin/env bash
# Client examples: Global VAT & Tax ID Validation API (RapidAPI).
set -euo pipefail

: "${RAPIDAPI_KEY:?set RAPIDAPI_KEY to your RapidAPI application key}"
RAPIDAPI_HOST="${RAPIDAPI_HOST:-global-vat-tax-id-validation-api.p.rapidapi.com}"
BASE="https://${RAPIDAPI_HOST}"

hdr=(-H "X-RapidAPI-Key: ${RAPIDAPI_KEY}" -H "X-RapidAPI-Host: ${RAPIDAPI_HOST}")
json=(-H "Content-Type: application/json")

echo "== support matrix =="
curl -sS "${hdr[@]}" "${BASE}/v1/jurisdictions"

echo
echo "== validate one VAT ID =="
curl -sS "${hdr[@]}" "${json[@]}" -X POST "${BASE}/v1/tax-id/validate" \
  -d '{"tax_id":"de 136 695 976","country":"DE"}'

echo
echo "== batch: one valid, one bad check digit =="
curl -sS "${hdr[@]}" "${json[@]}" -X POST "${BASE}/v1/tax-ids/validate" \
  -d '{"items":[{"id":"cust-88","tax_id":"FR 40 303 265 045"},{"id":"cust-89","tax_id":"FR 40 303 265 046"}]}'

echo
echo "== detect jurisdiction from a bare string =="
curl -sS "${hdr[@]}" "${json[@]}" -X POST "${BASE}/v1/tax-id/detect" \
  -d '{"items":[{"id":"x","tax_id":"DE136695976"}]}'

echo
echo "== one jurisdiction =="
curl -sS "${hdr[@]}" "${BASE}/v1/jurisdictions/DE"
echo
