
export const AskTable = ({ asks }: { asks: [string, string][] }) => {
    let currentTotal = 0;
    const relevantAsks = asks.slice(0, 15);
    relevantAsks.reverse();
    const asksWithTotal: [string, string, number][] = relevantAsks.map(([price, quantity]) => [price, quantity, currentTotal += Number(quantity)]);
    const maxTotal = relevantAsks.reduce((acc, [_, quantity]) => acc + Number(quantity), 0);
    asksWithTotal.reverse();

    return <div className="space-y-1 px-3 py-2">
        {asksWithTotal.map(([price, quantity, total]) => <Ask maxTotal={maxTotal} key={price} price={price} quantity={quantity} total={total} />)}
    </div>
}
function Ask({price, quantity, total, maxTotal}: {price: string, quantity: string, total: number, maxTotal: number}) {
    return <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-slate-950/70 hover:bg-slate-900 transition">
        <div
            className="absolute inset-y-0 left-0 bg-rose-500/20"
            style={{ width: `${(100 * total) / maxTotal}%` }}
        />
        <div className="relative flex items-center justify-between gap-3 px-3 py-2 text-[11px] text-slate-300">
            <div className="min-w-[90px] text-rose-400 font-medium">{formatNumber(price, 0, 2)}</div>
            <div className="flex-1 text-right">{formatNumber(quantity, 2, 6)}</div>
            <div className="w-[70px] text-right text-slate-500">{formatNumber(total.toString(), 2, 2)}</div>
        </div>
    </div>
}

function formatNumber(value: string, minimumFractionDigits = 0, maximumFractionDigits = 6) {
    const numeric = Number(value);
    if (Number.isNaN(numeric)) return value;
    return numeric.toLocaleString("en-IN", {
        minimumFractionDigits,
        maximumFractionDigits,
    });
}
