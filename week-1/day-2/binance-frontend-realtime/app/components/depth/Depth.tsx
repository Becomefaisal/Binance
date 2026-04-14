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
    
    return <div className="flex flex-col h-full rounded-3xl border border-slate-800 bg-slate-950 shadow-xl shadow-black/10 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-800 bg-slate-900">
            <div className="flex items-center justify-between gap-4">
                <div>
                    <p className="text-xs uppercase tracking-[0.32em] text-slate-500">Order Book</p>
                    <p className="mt-2 text-lg font-semibold text-white">{price ? formatPrice(price) : "-"}</p>
                </div>
                <div className="text-right text-xs text-slate-400">Live depth · updates every 10s</div>
            </div>
        </div>
        <div className="flex-1 flex flex-col overflow-hidden">
            {error ? (
                <div className="flex-1 flex items-center justify-center px-4 text-slate-400 text-sm">
                    {error}
                </div>
            ) : (
                <>
                    <div className="px-3 py-2 border-b border-slate-800 bg-slate-950 text-xs text-slate-400 flex justify-between">
                        <span>Price</span>
                        <span>Size</span>
                        <span>Total</span>
                    </div>
                    <div className="flex-1 overflow-y-auto">
                        {asks && <AskTable asks={asks} />}
                    </div>
                    <div className="py-2 text-center border-y border-slate-800 text-sm font-semibold text-slate-300 bg-slate-950">
                        {price ? formatPrice(price) : "Price unavailable"}
                    </div>
                    <div className="flex-1 overflow-y-auto">
                        {bids && <BidTable bids={bids} />}
                    </div>
                </>
            )}
        </div>
    </div>
}

function formatPrice(price?: string) {
    if (!price) return "-";
    const numeric = Number(price);
    if (Number.isNaN(numeric)) return "-";
    return numeric.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
    });
}

function TableHeader() {
    return <div className="flex justify-between text-xs px-3 py-2 border-b border-slate-800 bg-base-900">
    <div className="text-white">Price</div>
    <div className="text-slate-500">Size</div>
    <div className="text-slate-500">Total</div>
</div>
}