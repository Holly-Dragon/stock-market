import { Stock, PricePoint } from '../types';

const INITIAL_STOCKS: Stock[] = [
  {
    symbol: 'AAPL',
    name: '苹果公司',
    price: 178.52,
    change: 2.35,
    changePercent: 1.33,
    volume: 52340000,
    marketCap: 2780000000000,
    sector: '科技',
    history: [],
  },
  {
    symbol: 'MSFT',
    name: '微软公司',
    price: 378.91,
    change: 5.67,
    changePercent: 1.52,
    volume: 28900000,
    marketCap: 2750000000000,
    sector: '科技',
    history: [],
  },
  {
    symbol: 'GOOGL',
    name: '谷歌公司',
    price: 141.80,
    change: -1.23,
    changePercent: -0.86,
    volume: 18760000,
    marketCap: 1780000000000,
    sector: '科技',
    history: [],
  },
  {
    symbol: 'AMZN',
    name: '亚马逊',
    price: 178.25,
    change: 3.42,
    changePercent: 1.96,
    volume: 42300000,
    marketCap: 1850000000000,
    sector: '消费',
    history: [],
  },
  {
    symbol: 'TSLA',
    name: '特斯拉',
    price: 248.50,
    change: -8.75,
    changePercent: -3.40,
    volume: 98700000,
    marketCap: 790000000000,
    sector: '汽车',
    history: [],
  },
  {
    symbol: 'NVDA',
    name: '英伟达',
    price: 875.28,
    change: 15.32,
    changePercent: 1.78,
    volume: 35600000,
    marketCap: 2170000000000,
    sector: '科技',
    history: [],
  },
  {
    symbol: 'META',
    name: 'Meta平台',
    price: 505.95,
    change: 4.23,
    changePercent: 0.84,
    volume: 15600000,
    marketCap: 1290000000000,
    sector: '科技',
    history: [],
  },
  {
    symbol: 'JPM',
    name: '摩根大通',
    price: 195.67,
    change: 1.45,
    changePercent: 0.75,
    volume: 8920000,
    marketCap: 568000000000,
    sector: '金融',
    history: [],
  },
  {
    symbol: 'V',
    name: 'Visa公司',
    price: 279.45,
    change: 2.89,
    changePercent: 1.05,
    volume: 6540000,
    marketCap: 572000000000,
    sector: '金融',
    history: [],
  },
  {
    symbol: 'DIS',
    name: '迪士尼',
    price: 112.34,
    change: -2.15,
    changePercent: -1.88,
    volume: 12300000,
    marketCap: 206000000000,
    sector: '消费',
    history: [],
  },
];

class StockDataGenerator {
  private stocks: Stock[] = [];
  private intervals: Map<string, ReturnType<typeof setInterval>> = new Map();

  constructor() {
    this.stocks = this.initializeStocks();
    this.startSimulation();
  }

  private initializeStocks(): Stock[] {
    return INITIAL_STOCKS.map(stock => ({
      ...stock,
      history: this.generateHistory(stock.price),
    }));
  }

  private generateHistory(basePrice: number): PricePoint[] {
    const history: PricePoint[] = [];
    const now = new Date();
    
    for (let i = 30; i >= 0; i--) {
      const time = new Date(now);
      time.setMinutes(time.getMinutes() - i);
      const variation = (Math.random() - 0.5) * basePrice * 0.05;
      history.push({
        time: time.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
        price: parseFloat((basePrice + variation).toFixed(2)),
      });
    }
    
    return history;
  }

  private updateStockPrice(stock: Stock): Stock {
    const volatility = 0.008;
    const changePercent = (Math.random() - 0.5) * 2 * volatility;
    const change = stock.price * changePercent;
    
    const newPrice = Math.max(1, stock.price + change);
    const newChange = newPrice - stock.history[0]?.price || stock.price;
    const newChangePercent = (newChange / stock.history[0]?.price) * 100 || 0;
    
    return {
      ...stock,
      price: parseFloat(newPrice.toFixed(2)),
      change: parseFloat(newChange.toFixed(2)),
      changePercent: parseFloat(newChangePercent.toFixed(2)),
      volume: Math.floor(stock.volume * (0.8 + Math.random() * 0.4)),
      history: [
        ...stock.history.slice(1),
        {
          time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
          price: parseFloat(newPrice.toFixed(2)),
        },
      ],
    };
  }

  private startSimulation(): void {
    this.stocks.forEach(stock => {
      const interval = setInterval(() => {
        const index = this.stocks.findIndex(s => s.symbol === stock.symbol);
        if (index !== -1) {
          this.stocks[index] = this.updateStockPrice(stock);
        }
      }, 3000 + Math.random() * 2000);
      
      this.intervals.set(stock.symbol, interval);
    });
  }

  getStocks(): Stock[] {
    return this.stocks;
  }

  getStock(symbol: string): Stock | undefined {
    return this.stocks.find(s => s.symbol === symbol);
  }

  updateStock(symbol: string): Stock | undefined {
    const stock = this.getStock(symbol);
    if (!stock) return undefined;
    
    const updatedStock = this.updateStockPrice(stock);
    const index = this.stocks.findIndex(s => s.symbol === symbol);
    if (index !== -1) {
      this.stocks[index] = updatedStock;
    }
    
    return updatedStock;
  }

  stop(): void {
    this.intervals.forEach(interval => clearInterval(interval));
    this.intervals.clear();
  }
}

export const stockDataGenerator = new StockDataGenerator();
