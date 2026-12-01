# Global VAT & Tax ID Validation API — Client SDK & Examples

Client-only examples for the **Global VAT & Tax ID Validation API** on RapidAPI.

- Hub page: https://rapidapi.com/MohitTripathi/api/global-vat-tax-id-validation-api
- Host: `global-vat-tax-id-validation-api.p.rapidapi.com`
- Rules version: `vat-2026.1`
- Coverage: 36 jurisdictions, 39 country+kind pairs (VAT, ABN, UEN, GSTIN, TIN and more), format checks plus published check-digit formulas, batch of 100

This repository contains request examples only. It does not include the API implementation.

## Authentication

RapidAPI terminates auth and proxies to the origin. Send both headers:

| Header | Value |
|---|---|
| `X-RapidAPI-Key` | your RapidAPI application key |
| `X-RapidAPI-Host` | `global-vat-tax-id-validation-api.p.rapidapi.com` |

```bash
export RAPIDAPI_KEY="YOUR_RAPIDAPI_KEY"   # placeholder, never commit a real key
export RAPIDAPI_HOST="global-vat-tax-id-validation-api.p.rapidapi.com"
```

RapidAPI injects the origin credentials for you. Do not send an origin secret from a client.

## Endpoints

| Method | Path | Purpose |
|---|---|---|
| POST | `/v1/tax-id/validate` | Validate one identifier |
| POST | `/v1/tax-ids/validate` | Validate 1–100 identifiers |
| POST | `/v1/tax-id/detect` | Infer jurisdiction and kind (1–20 candidates) |
| GET | `/v1/jurisdictions` | Full support matrix |
| GET | `/v1/jurisdictions/{cc}` | One jurisdiction, formula and examples |
| GET | `/health` | Health check |

Validation is **structural**: syntax, length and the country's published check digit. It does not confirm registry existence (VIES, HMRC, GST portals) — `metadata.registry_verified` is always `false`.

## Verified response (rules vat-2026.1)

`POST /v1/tax-id/validate` with `{"tax_id":"de 136 695 976","country":"DE"}`:

```json
{
  "input": "de 136 695 976",
  "normalized": "DE136695976",
  "country": "DE",
  "kind": "vat",
  "valid": true,
  "format_ok": true,
  "checksum": "passed",
  "checksum_algorithm": "iso7064_mod11_10",
  "confidence": "high",
  "warnings": [],
  "reason": null,
  "metadata": {
    "vat_prefix": "DE",
    "national_length": 9,
    "reverse_charge_eligible_input": true,
    "registry_verified": false
  },
  "rules_version": "vat-2026.1"
}
```

A bad check digit returns `200` with `"valid": false` and `"reason": "checksum_failed"`; it is a validation answer, not a transport error. `checksum` is one of `passed | failed | not_published | not_applicable`, so a format-only jurisdiction is never silently reported as checksum-verified.

## Batch

`POST /v1/tax-ids/validate` takes up to 100 items and adds a summary:

```json
{
  "items": [
    { "id": "cust-88", "tax_id": "FR 40 303 265 045" },
    { "id": "cust-89", "tax_id": "FR 40 303 265 046" }
  ]
}
```

```json
{
  "results": [
    { "id": "cust-88", "country": "FR", "kind": "vat", "valid": true,
      "checksum": "passed", "confidence": "high", "warnings": [] },
    { "id": "cust-89", "country": "FR", "kind": "vat", "valid": false,
      "checksum": "failed", "confidence": "high", "warnings": [],
      "reason": "checksum_failed" }
  ],
  "summary": { "count": 2, "valid": 1, "invalid": 1, "by_confidence": { "high": 2 } },
  "meta": { "count": 2, "rules_version": "vat-2026.1" }
}
```

## Detect

`POST /v1/tax-id/detect` takes a bare string and returns scored candidates; it never returns a single silent guess:

```json
{ "items": [ { "id": "x", "tax_id": "DE136695976" } ] }
```

```json
{
  "results": [
    {
      "id": "x",
      "normalized": "DE136695976",
      "ambiguous": false,
      "best": { "country": "DE", "kind": "vat", "score": 100,
                "reason": "prefix_and_checksum", "checksum": "passed", "valid": true },
      "candidates": [
        { "country": "DE", "kind": "vat", "score": 100,
          "reason": "prefix_and_checksum", "checksum": "passed", "valid": true }
      ]
    }
  ],
  "meta": { "count": 1, "rules_version": "vat-2026.1" }
}
```

The real collision vector `100000207` passes the Canadian Luhn, German ISO 7064 and Portuguese mod-11 checks, and comes back with `"ambiguous": true` and three candidates.

## Notes

- Batch limit is 100 identifiers (20 for detect); request body limit is 64 KB.
- `checksum` distinguishes published check digits from `not_published` formats.
- No registry lookup, no egress and no stored input.

## Files

- `curl/examples.sh` — shell examples
- `python/sdk_example.py` — Python `requests` examples
- `node/sdk_example.mjs` — Node 18+ examples
- `n8n/workflow.json` — importable n8n workflow
