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
            const response = await fetch(`https://public.coindcx.com/market_data/orderbook?pair=${encodeURIComponent(pair)}`);
            const data = await response.json();

            const bids = Object.entries(data.bids || {}).map(([price, quantity]) => [String(price), String(quantity)] as [string, string]);
            const asks = Object.entries(data.asks || {}).map(([price, quantity]) => [String(price), String(quantity)] as [string, string]);

            bids.sort((a, b) => Number(b[0]) - Number(a[0]));
            asks.sort((a, b) => Number(a[0]) - Number(b[0]));

            return Response.json({ bids, asks, lastUpdateId: String(data.timestamp ?? '') });
        }

        const response = await fetch(`https://api.backpack.exchange/api/v1/depth?symbol=${symbol}`, {
            headers: {
                'Accept': 'application/json',
            },
        });
        const data = await response.json();
        return Response.json(data);
    } catch (error) {
        console.error('Proxy error:', error);
        return Response.json({ error: 'Failed to fetch depth' }, { status: 500 });
    }
}
