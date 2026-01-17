import { describe, it, expect } from "vitest";
import { buildUcpManifest } from "../src/ucp/ucpClient.js";
import { nishijin } from "../src/products/nishijin.js";
import fs from "fs";
import path from "path";

// Helper to read JSON
const readJson = (relativePath: string) => {
    return JSON.parse(fs.readFileSync(path.resolve(process.cwd(), relativePath), 'utf-8'));
};
// In vitest environment __dirname might work or not depending on config, 
// using relative path from CWD is safer if run from root.
const en = readJson("src/i18n/en.json");
const ja = readJson("src/i18n/ja.json");

describe("UCP manifest generation", () => {
    it("generates manifest for nishijin (en)", () => {
        const m = buildUcpManifest(nishijin, en, "en");
        expect(m.id).toBe(nishijin.id);
        expect(m.title).toBe(en["product.nishijin.title"]);
        expect(m.price.amount_cents).toBe(nishijin.priceCents);
    });

    it("generates manifest for nishijin (ja)", () => {
        const m = buildUcpManifest(nishijin, ja, "ja");
        expect(m.title).toBe(ja["product.nishijin.title"]);
    });
});
