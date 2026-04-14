export async function GET() {
    try {
        const response = await fetch("https://api.coindcx.com/exchange/ticker");
        if (!response.ok) {
            console.error("CoinDCX proxy error:", response.status);
            return Response.json({ error: "Failed to fetch CoinDCX tickers" }, { status: 500 });
        }

        const data = await response.json();
        const symbols = new Set(["BTCINR", "ETHINR", "SOLINR", "BNBINR", "ADAINR", "XRPINR"]);
        const filtered = Array.isArray(data)
            ? data.filter((item: any) => symbols.has(item.market))
            : [];

        return Response.json(filtered);
    } catch (error) {
        console.error("CoinDCX proxy error:", error);
        return Response.json({ error: "Failed to fetch CoinDCX tickers" }, { status: 500 });
    }
}
