
export const BidTable = ({ bids }: {bids: [string, string][]}) => {
    let currentTotal = 0; 
    const relevantBids = bids.slice(0, 15);
    const bidsWithTotal: [string, string, number][] = relevantBids.map(([price, quantity]) => [price, quantity, currentTotal += Number(quantity)]);
    const maxTotal = relevantBids.reduce((acc, [_, quantity]) => acc + Number(quantity), 0);

    return <div className="space-y-1 px-3 py-2">
        {bidsWithTotal?.map(([price, quantity, total]) => <Bid maxTotal={maxTotal} total={total} key={price} price={price} quantity={quantity} />)}
    </div>
}

function Bid({ price, quantity, total, maxTotal }: { price: string, quantity: string, total: number, maxTotal: number }) {
    return (
        <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-slate-950/70 hover:bg-slate-900 transition">
            <div
                className="absolute inset-y-0 left-0 bg-emerald-500/20"
                style={{ width: `${(100 * total) / maxTotal}%` }}
            />
            <div className="relative flex items-center justify-between gap-3 px-3 py-2 text-[11px] text-slate-300">
                <div className="min-w-[90px] text-emerald-300 font-medium">{formatNumber(price, 0, 2)}</div>
                <div className="flex-1 text-right">{formatNumber(quantity, 2, 6)}</div>
                <div className="w-[70px] text-right text-slate-500">{formatNumber(total.toString(), 2, 2)}</div>
            </div>
        </div>
    );
}

function formatNumber(value: string, minimumFractionDigits = 0, maximumFractionDigits = 6) {
    const numeric = Number(value);
    if (Number.isNaN(numeric)) return value;
    return numeric.toLocaleString("en-IN", {
        minimumFractionDigits,
        maximumFractionDigits,
    });
}

