"use client";

import { useEffect, useState } from "react";
import type { Trade } from "../utils/types";
import { getTrades } from "../utils/httpClient";

export function Trades({ market }: { market: string }) {
    const [trades, setTrades] = useState<Trade[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let intervalId: NodeJS.Timeout;

        const loadTrades = async () => {
            try {
                const freshTrades = await getTrades(market);
                setTrades(freshTrades.slice(0, 100).reverse());
                setError(null);
            } catch (err) {
                console.error("Error fetching trades:", err);
                setError("Unable to load trades");
            } finally {
                setLoading(false);
            }
        };

        loadTrades();
        intervalId = setInterval(loadTrades, 10000);

        return () => {
            clearInterval(intervalId);
        };
    }, [market]);

    return (
        <div className="flex flex-col h-full rounded-3xl border border-slate-800 bg-slate-950 shadow-xl shadow-black/10 overflow-hidden">
            <div className="flex items-center justify-between gap-4 border-b border-slate-800 px-4 py-3 bg-slate-900">
                <div>
                    <p className="text-xs uppercase tracking-[0.32em] text-slate-500">Recent Trades</p>
                    <p className="mt-1 text-sm text-slate-300">Live trade history · refreshed every 10s</p>
                </div>
                <span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-400">{trades.length} rows</span>
            </div>
            <div className="flex-1 overflow-y-auto">
                {error ? (
                    <div className="flex items-center justify-center h-full px-4 text-slate-400 text-sm">
                        {error}
                    </div>
                ) : (
                    <table className="w-full text-xs">
                        <thead className="sticky top-0 bg-slate-950 border-b border-slate-800">
                            <tr className="text-slate-500 text-left">
                                <th className="px-3 py-3">Price</th>
                                <th className="px-3 py-3">Size</th>
                                <th className="px-3 py-3">Time</th>
                            </tr>
                        </thead>
                        <tbody>
                            {trades.length > 0 ? (
                                trades.map((trade, index) => (
                                    <tr
                                        key={`${trade.id}-${index}`}
                                        className={`border-b border-slate-900 transition hover:bg-slate-900 ${
                                            trade.isBuyerMaker ? "text-red-400" : "text-emerald-400"
                                        }`}
                                    >
                                        <td className="px-3 py-3 font-medium">
                                            {formatPrice(trade.price)}
                                        </td>
                                        <td className="px-3 py-3 text-slate-300">
                                            {formatQuantity(trade.quantity)}
                                        </td>
                                        <td className="px-3 py-3 text-slate-500">
                                            {formatTime(trade.timestamp)}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={3} className="px-3 py-8 text-center text-slate-500">
                                        {loading ? "Loading trades..." : "No trades yet"}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}

function formatPrice(price: string) {
    const numeric = Number(price);
    if (Number.isNaN(numeric)) return price;
    return numeric.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    });
}

function formatQuantity(quantity: string) {
    const numeric = Number(quantity);
    if (Number.isNaN(numeric)) return quantity;
    return numeric.toLocaleString("en-IN", {
        minimumFractionDigits: 4,
        maximumFractionDigits: 6,
    });
}

function formatTime(timestamp: number) {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}
