export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const symbol = searchParams.get('symbol');
        const interval = searchParams.get('interval');
        const startTime = searchParams.get('startTime');
        const endTime = searchParams.get('endTime');
        
        if (!symbol || !interval || !startTime || !endTime) {
            return Response.json({ error: 'symbol, interval, startTime, endTime parameters required' }, { status: 400 });
        }

        if (symbol.endsWith('INR')) {
            const base = symbol.slice(0, -3);
            const pair = `I-${base}_INR`;
            const response = await fetch(`https://public.coindcx.com/market_data/candles?pair=${encodeURIComponent(pair)}&interval=${interval}&from=${startTime}&to=${endTime}`);
            const data = await response.json();

            const mapped = Array.isArray(data)
                ? data.map((item: any) => ({
                      open: String(item.open),
                      high: String(item.high),
                      low: String(item.low),
                      close: String(item.close),
                      volume: String(item.volume ?? item.v ?? 0),
                      quoteVolume: String(item.volume ?? item.v ?? 0),
                      trades: String(item.t ?? item.n ?? 0),
                      start: String(item.time ?? item.start ?? 0),
                      end: String(item.time ?? item.end ?? 0),
                  }))
                : [];

            return Response.json(mapped);
        }

        const response = await fetch(`https://api.backpack.exchange/api/v1/klines?symbol=${symbol}&interval=${interval}&startTime=${startTime}&endTime=${endTime}`, {
            headers: {
                'Accept': 'application/json',
            },
        });
        const data = await response.json();
        return Response.json(data);
    } catch (error) {
        console.error('Proxy error:', error);
        return Response.json({ error: 'Failed to fetch klines' }, { status: 500 });
    }
}
