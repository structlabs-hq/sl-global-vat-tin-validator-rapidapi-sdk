// Client example: Global VAT & Tax ID Validation API (RapidAPI).
// Node 18+ (global fetch). Run: RAPIDAPI_KEY=... node sdk_example.mjs

const HOST =
  process.env.RAPIDAPI_HOST ?? "global-vat-tax-id-validation-api.p.rapidapi.com";
const BASE = `https://${HOST}`;
const KEY = process.env.RAPIDAPI_KEY;

if (!KEY) {
  console.error("set RAPIDAPI_KEY to your RapidAPI application key");
  process.exit(1);
}

const HEADERS = {
  "X-RapidAPI-Key": KEY,
  "X-RapidAPI-Host": HOST,
  "Content-Type": "application/json",
};

async function request(path, init = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: { ...HEADERS, ...(init.headers ?? {}) },
  });
  const body = await res.json();
  if (!res.ok) {
    throw new Error(
      `${res.status} ${body?.error?.code ?? "ERROR"}: ${body?.error?.message ?? ""}`,
    );
  }
  return body;
}

const get = (path) => request(path);
const post = (path, payload) =>
  request(path, { method: "POST", body: JSON.stringify(payload) });

const matrix = await get("/v1/jurisdictions");
console.log("rules:", matrix.rules_version, "jurisdictions:", matrix.count);

const one = await post("/v1/tax-id/validate", {
  tax_id: "de 136 695 976",
  country: "DE",
});
console.log(
  "DE136695976:",
  "valid:",
  one.valid,
  "checksum:",
  one.checksum,
  "confidence:",
  one.confidence,
);

const batch = await post("/v1/tax-ids/validate", {
  items: [
    { id: "cust-88", tax_id: "FR 40 303 265 045" },
    { id: "cust-89", tax_id: "FR 40 303 265 046" },
  ],
});
console.log("batch summary:", batch.summary);

const detect = await post("/v1/tax-id/detect", {
  items: [{ id: "x", tax_id: "DE136695976" }],
});
const row = detect.results[0];
console.log("detected:", row.best?.country, row.best?.kind, "ambiguous:", row.ambiguous);

const de = await get("/v1/jurisdictions/DE");
console.log("DE kinds:", de.kinds.map((k) => k.kind).join(","), "formula:", de.kinds[0].formula);
