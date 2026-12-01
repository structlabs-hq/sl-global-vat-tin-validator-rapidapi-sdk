"""Client example: Global VAT & Tax ID Validation API (RapidAPI).

Dependency: requests (pip install requests)
Set RAPIDAPI_KEY in the environment. Never commit a real key.
"""

import os
import sys

import requests

HOST = os.environ.get(
    "RAPIDAPI_HOST", "global-vat-tax-id-validation-api.p.rapidapi.com"
)
BASE = f"https://{HOST}"
KEY = os.environ.get("RAPIDAPI_KEY")

if not KEY:
    sys.exit("set RAPIDAPI_KEY to your RapidAPI application key")

session = requests.Session()
session.headers.update({"X-RapidAPI-Key": KEY, "X-RapidAPI-Host": HOST})


def get(path):
    r = session.get(f"{BASE}{path}", timeout=30)
    r.raise_for_status()
    return r.json()


def post(path, payload):
    r = session.post(f"{BASE}{path}", json=payload, timeout=30)
    r.raise_for_status()
    return r.json()


def main():
    matrix = get("/v1/jurisdictions")
    print("rules:", matrix["rules_version"], "jurisdictions:", matrix["count"])

    one = post("/v1/tax-id/validate", {"tax_id": "de 136 695 976", "country": "DE"})
    print(
        "DE136695976:",
        "valid:",
        one["valid"],
        "checksum:",
        one["checksum"],
        "confidence:",
        one["confidence"],
    )

    batch = post(
        "/v1/tax-ids/validate",
        {
            "items": [
                {"id": "cust-88", "tax_id": "FR 40 303 265 045"},
                {"id": "cust-89", "tax_id": "FR 40 303 265 046"},
            ]
        },
    )
    print("batch summary:", batch["summary"])

    detected = post(
        "/v1/tax-id/detect", {"items": [{"id": "x", "tax_id": "DE136695976"}]}
    )
    best = detected["results"][0]["best"]
    print("detected:", best["country"], best["kind"], "ambiguous:", detected["results"][0]["ambiguous"])

    de = get("/v1/jurisdictions/DE")
    print("DE kinds:", [k["kind"] for k in de["kinds"]], "formula:", de["kinds"][0]["formula"])


if __name__ == "__main__":
    main()
