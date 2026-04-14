import axios from "axios";
import { Depth, KLine, Ticker, Trade } from "./types";

const BASE_URL = "/api/proxy";
const axiosInstance = axios.create({
    baseURL: BASE_URL,
    timeout: 10000,
});

export async function getTicker(market: string): Promise<Ticker> {
    if (market.endsWith("INR")) {
        const response = await axiosInstance.get(`/coindcx-tickers`);
        const ticker = response.data.find((t: any) => t.market === market);
        if (!ticker) {
            throw new Error(`No ticker found for ${market}`);
        }
        return {
            firstPrice: ticker.last_price,
            high: ticker.high,
            lastPrice: ticker.last_price,
            low: ticker.low,
            priceChange: ticker.change_24_hour,
            priceChangePercent: ticker.change_24_hour,
            quoteVolume: ticker.volume,
            symbol: ticker.market,
            trades: "0",
            volume: ticker.volume,
        };
    }

    const tickers = await getTickers();
    const ticker = tickers.find(t => t.symbol === market);
    if (!ticker) {
        throw new Error(`No ticker found for ${market}`);
    }
    return ticker;
}

export async function getTickers(): Promise<Ticker[]> {
    const response = await axiosInstance.get(`/tickers`);
    return response.data;
}


export async function getDepth(market: string): Promise<Depth> {
    const response = await axiosInstance.get(`/depth?symbol=${market}`);
    return response.data;
}
export async function getTrades(market: string): Promise<Trade[]> {
    const response = await axiosInstance.get(`/trades?symbol=${market}`);
    return response.data;
}

export async function getKlines(market: string, interval: string, startTime: number, endTime: number): Promise<KLine[]> {
    const response = await axiosInstance.get(`/klines?symbol=${market}&interval=${interval}&startTime=${startTime}&endTime=${endTime}`);
    const data: KLine[] = response.data;
    return data.sort((x, y) => (Number(x.end) < Number(y.end) ? -1 : 1));
}
