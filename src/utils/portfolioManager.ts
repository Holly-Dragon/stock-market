import { Portfolio, Position, Transaction } from '../types';
import { api } from '../services/api';

class PortfolioManager {
  private portfolio: Portfolio;
  private transactions: Transaction[];

  constructor(initialCash: number = 100000) {
    this.portfolio = {
      cash: initialCash,
      stocks: [],
      totalValue: initialCash,
      totalProfitLoss: 0,
      totalProfitLossPercent: 0,
    };
    this.transactions = [];
    this.updatePortfolio();
  }

  private updatePortfolio(): void {
    let stocksValue = 0;
    let totalCost = 0;

    this.portfolio.stocks.forEach(position => {
      stocksValue += position.totalValue;
      totalCost += position.averagePrice * position.shares;
    });

    this.portfolio.totalValue = this.portfolio.cash + stocksValue;
    this.portfolio.totalProfitLoss = stocksValue - totalCost;
    this.portfolio.totalProfitLossPercent = totalCost > 0
      ? ((stocksValue - totalCost) / totalCost) * 100
      : 0;
  }

  private async syncTransaction(transaction: Transaction): Promise<void> {
    try {
      await api.createTransaction(transaction);
    } catch (error) {
      console.error('Failed to sync transaction:', error);
    }
  }

  buyStock(symbol: string, name: string, price: number, shares: number): { success: boolean; message: string } {
    const total = price * shares;

    if (total > this.portfolio.cash) {
      return { success: false, message: '余额不足' };
    }

    if (shares <= 0) {
      return { success: false, message: '股数必须大于0' };
    }

    this.portfolio.cash -= total;

    const existingPosition = this.portfolio.stocks.find(p => p.symbol === symbol);
    if (existingPosition) {
      const totalShares = existingPosition.shares + shares;
      const totalCost = existingPosition.averagePrice * existingPosition.shares + total;
      existingPosition.shares = totalShares;
      existingPosition.averagePrice = totalCost / totalShares;
      existingPosition.currentPrice = price;
      existingPosition.totalValue = totalShares * price;
      existingPosition.profitLoss = (price - existingPosition.averagePrice) * totalShares;
      existingPosition.profitLossPercent = ((price - existingPosition.averagePrice) / existingPosition.averagePrice) * 100;
    } else {
      this.portfolio.stocks.push({
        symbol,
        name,
        shares,
        averagePrice: price,
        currentPrice: price,
        totalValue: price * shares,
        profitLoss: 0,
        profitLossPercent: 0,
      });
    }

    const transaction = this.addTransaction('buy', symbol, name, shares, price, total);
    this.updatePortfolio();

    // Sync to backend asynchronously
    this.syncTransaction(transaction).catch(console.error);

    return { success: true, message: `成功买入 ${shares} 股 ${symbol}` };
  }

  sellStock(symbol: string, name: string, price: number, shares: number): { success: boolean; message: string } {
    const position = this.portfolio.stocks.find(p => p.symbol === symbol);

    if (!position) {
      return { success: false, message: '未持有该股票' };
    }

    if (shares > position.shares) {
      return { success: false, message: '持股数量不足' };
    }

    if (shares <= 0) {
      return { success: false, message: '股数必须大于0' };
    }

    const total = price * shares;
    this.portfolio.cash += total;

    if (shares === position.shares) {
      this.portfolio.stocks = this.portfolio.stocks.filter(p => p.symbol !== symbol);
    } else {
      position.shares -= shares;
      position.totalValue = position.shares * price;
      position.profitLoss = (price - position.averagePrice) * position.shares;
      position.profitLossPercent = ((price - position.averagePrice) / position.averagePrice) * 100;
    }

    const transaction = this.addTransaction('sell', symbol, name, shares, price, total);
    this.updatePortfolio();

    // Sync to backend asynchronously
    this.syncTransaction(transaction).catch(console.error);

    return { success: true, message: `成功卖出 ${shares} 股 ${symbol}` };
  }

  private addTransaction(type: 'buy' | 'sell', symbol: string, name: string, shares: number, price: number, total: number): Transaction {
    const transaction: Transaction = {
      id: Date.now().toString(),
      type,
      symbol,
      name,
      shares,
      price,
      total,
      timestamp: new Date().toLocaleString('zh-CN'),
    };

    this.transactions.unshift(transaction);
    if (this.transactions.length > 100) {
      this.transactions.pop();
    }

    return transaction;
  }

  updateStockPrices(symbol: string, newPrice: number): void {
    this.portfolio.stocks.forEach(position => {
      if (position.symbol === symbol) {
        position.currentPrice = newPrice;
        position.totalValue = position.shares * newPrice;
        position.profitLoss = (newPrice - position.averagePrice) * position.shares;
        position.profitLossPercent = ((newPrice - position.averagePrice) / position.averagePrice) * 100;
      }
    });
    this.updatePortfolio();
  }

  getPortfolio(): Portfolio {
    return { ...this.portfolio };
  }

  getTransactions(): Transaction[] {
    return [...this.transactions];
  }

  getPosition(symbol: string): Position | undefined {
    return this.portfolio.stocks.find(p => p.symbol === symbol);
  }
}

export const portfolioManager = new PortfolioManager(100000);
