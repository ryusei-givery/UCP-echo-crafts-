export type Locale = "en" | "ja";

export type ProductInput = {
    id: string;
    slug: string;
    priceCents: number;
    currency: string;
    metadata?: Record<string, any>;
};

export function buildUcpManifest(product: ProductInput, localeTexts: Record<string, string>, locale: Locale) {
    // 最小限の UCP 互換構造（@universal-commerce-protocol/ucp のユーティリティがあれば置換）
    return {
        ucp_version: "2026-01-11",
        id: product.id,
        slug: product.slug,
        title: localeTexts[`product.${product.slug}.title`] || product.slug,
        description: localeTexts[`product.${product.slug}.description`] || "",
        price: {
            amount_cents: product.priceCents,
            currency: product.currency
        },
        metadata: product.metadata || {}
    };
}
