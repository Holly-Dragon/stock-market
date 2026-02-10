export interface Stock {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap: number;
  sector: string;
  history: PricePoint[];
}

export interface PricePoint {
  time: string;
  price: number;
}

export interface Portfolio {
  cash: number;
  stocks: Position[];
  totalValue: number;
  totalProfitLoss: number;
  totalProfitLossPercent: number;
}

export interface Position {
  symbol: string;
  name: string;
  shares: number;
  averagePrice: number;
  currentPrice: number;
  totalValue: number;
  profitLoss: number;
  profitLossPercent: number;
}

export interface Transaction {
  id: string;
  type: 'buy' | 'sell';
  symbol: string;
  name: string;
  shares: number;
  price: number;
  total: number;
  timestamp: string;
}

export interface OrderForm {
  symbol: string;
  shares: number;
  type: 'market' | 'limit';
  limitPrice?: number;
}
