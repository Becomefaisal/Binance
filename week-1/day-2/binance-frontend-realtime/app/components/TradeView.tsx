import { useEffect, useRef, useState } from "react";
import { ChartManager } from "../utils/ChartManager";
import { getKlines } from "../utils/httpClient";
import type { KLine } from "../utils/types";

export function TradeView({
  market,
}: {
  market: string;
}) {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartManagerRef = useRef<ChartManager | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const init = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        let klineData: KLine[] = [];
        try {
          klineData = await getKlines(
            market,
            "1h",
            Math.floor((new Date().getTime() - 1000 * 60 * 60 * 24 * 7) / 1000),
            Math.floor(new Date().getTime() / 1000)
          );
        } catch (e) {
          console.error("Error fetching klines:", e);
          setError("Unable to load chart data");
        }

        if (isMounted && chartRef.current) {
          if (chartManagerRef.current) {
            chartManagerRef.current.destroy();
          }

          const chartData = klineData?.map((x) => ({
            close: parseFloat(x.close),
            high: parseFloat(x.high),
            low: parseFloat(x.low),
            open: parseFloat(x.open),
            timestamp: new Date(Number(x.end)),
          })).sort((x, y) => (x.timestamp < y.timestamp ? -1 : 1)) || [];

          const chartManager = new ChartManager(
            chartRef.current,
            chartData,
            {
              background: "#0e0f14",
              color: "white",
            }
          );
          chartManagerRef.current = chartManager;

          setIsLoading(false);
        }
      } catch (err) {
        console.error("Chart initialization error:", err);
        if (isMounted) {
          setError("Failed to initialize chart");
          setIsLoading(false);
        }
      }
    };

    init();

    return () => {
      isMounted = false;
      if (chartManagerRef.current) {
        chartManagerRef.current.destroy();
      }
    };
  }, [market]);

  return (
    <div className="flex flex-col h-full rounded-3xl border border-slate-800 bg-slate-950 shadow-xl shadow-black/10 overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800 bg-slate-900">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.32em] text-slate-500">Price chart</p>
            <p className="mt-1 text-sm font-semibold text-white">7-day INR candlesticks</p>
          </div>
          <span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-400">1h interval</span>
        </div>
      </div>
      <div className="relative w-full flex-1" style={{ minHeight: 540 }}>
        {isLoading && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/90">
            <div className="text-slate-400">Loading chart...</div>
          </div>
        )}
        {error && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/90">
            <div className="text-red-400">{error}</div>
          </div>
        )}
        <div ref={chartRef} className="h-full w-full" />
      </div>
    </div>
  );
}


