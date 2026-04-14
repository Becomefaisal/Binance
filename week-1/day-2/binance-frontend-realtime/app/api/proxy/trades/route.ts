export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const symbol = searchParams.get('symbol');
        
        if (!symbol) {
            return Response.json({ error: 'symbol parameter required' }, { status: 400 });
        }

        if (symbol.endsWith('INR')) {
            const base = symbol.slice(0, -3);
            const pair = `I-${base}_INR`;
            const response = await fetch(`https://public.coindcx.com/market_data/trade_history?pair=${encodeURIComponent(pair)}&limit=100`);
            const data = await response.json();

            const mapped = Array.isArray(data)
                ? data.map((item: any, index: number) => ({
                      id: Number(item.T ?? index),
                      isBuyerMaker: Boolean(item.m),
                      price: String(item.p),
                      quantity: String(item.q),
                      quoteQuantity: String(item.Q ?? ''),
                      timestamp: Number(item.T ?? Date.now()),
                  }))
                : [];

            return Response.json(mapped);
        }

        const response = await fetch(`https://api.backpack.exchange/api/v1/trades?symbol=${symbol}`, {
            headers: {
                'Accept': 'application/json',
            },
        });
        const data = await response.json();
        return Response.json(data);
    } catch (error) {
        console.error('Proxy error:', error);
        return Response.json({ error: 'Failed to fetch trades' }, { status: 500 });
    }
}
