"use client";

import { useEffect, useState } from "react";
import { getDepth, getTicker } from "../../utils/httpClient";
import { BidTable } from "./BidTable";
import { AskTable } from "./AskTable";

export function Depth({ market }: {market: string}) {
    const [bids, setBids] = useState<[string, string][]>();
    const [asks, setAsks] = useState<[string, string][]>();
    const [price, setPrice] = useState<string>();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let intervalId: NodeJS.Timeout;

        const loadDepth = async () => {
            try {
                const depthData = await getDepth(market);
                setBids(depthData.bids.reverse());
                setAsks(depthData.asks);

                const tickerData = await getTicker(market);
                setPrice(tickerData.lastPrice);
                setError(null);
            } catch (err) {
                console.error("Error fetching depth:", err);
                setError("Unable to load depth data");
            } finally {
                setLoading(false);
            }
        };

        loadDepth();
        intervalId = setInterval(loadDepth, 10000);

        return () => {
            clearInterval(intervalId);
        };
    }, [market]);
    
    return <div className="flex flex-col h-full">
        <TableHeader />
        {error ? (
            <div className="flex-1 flex items-center justify-center text-slate-400 text-sm">
                {error}
            </div>
        ) : (
            <>
                {asks && <div className="flex-1 overflow-y-auto"><AskTable asks={asks} /></div>}
                {price && <div className="py-2 text-center border-y border-slate-700 font-semibold text-green-500">{price}</div>}
                {bids && <div className="flex-1 overflow-y-auto"><BidTable bids={bids} /></div>}
            </>
        )}
    </div>
}

function TableHeader() {
    return <div className="flex justify-between text-xs px-3 py-2 border-b border-slate-800 bg-base-900">
    <div className="text-white">Price</div>
    <div className="text-slate-500">Size</div>
    <div className="text-slate-500">Total</div>
</div>
}