const API_URL =
    "https://app.tablecrm.com/api/v1/nomenclature/?token=af1874616430e04cfd4bce30035789907e899fc7c3a1a4bb27254828ff304a77";

export interface ProductPayload {
    name: string;
    type: string;
    description_short: string;
    description_long: string;
    code: string;
    unit: number;
    category: number;
    cashback_type: string;
    seo_title: string;
    seo_description: string;
    seo_keywords: string[];
    global_category_id: number;
    marketplace_price: number;
    chatting_percent: number;
    address: string;
    latitude: number;
    longitude: number;
}

export async function createProduct(data: ProductPayload) {
    const response = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify([data]),
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Ошибка API: ${response.status} — ${errorText}`);
    }

    return response.json();
}
