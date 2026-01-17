import express from "express";
import { nishijin } from "./products/nishijin.js";
import { indigo } from "./products/indigo.js";
import { buildUcpManifest } from "./ucp/ucpClient.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// To handle JSON imports in ESM without import assertions (depends on node version/flags), 
// or simply read them. For simplicity and compatibility, I'll read them or use createRequire if needed.
// But node 20+ supports "import attributes" or "assert" but syntax varies.
// Safest is to read them with fs.
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const readJson = (relativePath: string) => {
    return JSON.parse(fs.readFileSync(path.join(process.cwd(), 'src', relativePath), 'utf-8'));
};

const en = readJson('./i18n/en.json');
const ja = readJson('./i18n/ja.json');

const app = express();
app.use(express.json());

// /.well-known/ucp を静的で返すエンドポイント（本番は静的ファイルで配信推奨）
// NOTE: We need to serve this from the root of the project or copy it to dist.
// Assuming we run from project root, or we serve it specifically.
app.get("/.well-known/ucp", (req, res) => {
    try {
        // Try reading from process.cwd()
        const data = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), ".well-known/ucp"), "utf-8"));
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.send(data);
    } catch (e) {
        console.error(e);
        res.status(500).send("Error loading UCP discovery file");
    }
});

// カタログ API（簡易、公開読み取り専用）
app.get("/ucp/api/catalog", (req, res) => {
    const locale = (req.query.lang === "ja" ? "ja" : "en") as "en" | "ja";
    const texts = locale === "ja" ? ja : en;
    const manifests = [
        buildUcpManifest(nishijin, texts, locale),
        buildUcpManifest(indigo, texts, locale)
    ];
    res.json({ items: manifests });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

export default app;
