import { useState, useEffect } from 'react';
import { Box, Container, Card, CardContent, Typography, Button, Chip, Grid2, Dialog, DialogTitle, DialogContent, DialogActions, TextField } from '@mui/material';
import { TrendingUp, TrendingDown, Sell, ShoppingCart } from '@mui/icons-material';
import { Stock, Portfolio } from '../types';
import { portfolioManager } from '../utils/portfolioManager';

interface PortfolioViewProps {
  stocks: Stock[];
}

export default function PortfolioView({ stocks }: PortfolioViewProps) {
  const [portfolio, setPortfolio] = useState<Portfolio>(portfolioManager.getPortfolio());
  const [sellDialog, setSellDialog] = useState(false);
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null);
  const [shares, setShares] = useState('');

  useEffect(() => {
    setPortfolio(portfolioManager.getPortfolio());
  }, [stocks]);

  const handleSell = () => {
    if (!selectedStock) return;

    const sharesNum = parseInt(shares);
    if (!sharesNum || sharesNum <= 0) return;

    portfolioManager.sellStock(selectedStock.symbol, selectedStock.name, selectedStock.price, sharesNum);
    setSellDialog(false);
    setShares('');
    setPortfolio(portfolioManager.getPortfolio());
  };

  const positionCards = portfolio.stocks.map((position) => (
    <Grid2 key={position.symbol} size={{ xs: 12, md: 6 }}>
      <Card sx={{ height: '100%', transition: 'all 0.3s ease', '&:hover': { transform: 'translateY(-4px)', boxShadow: 3 } }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                {position.symbol}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {position.name}
              </Typography>
            </Box>
            {position.profitLossPercent >= 0 ? (
              <Chip
                label={`+${position.profitLossPercent.toFixed(2)}%`}
                size="small"
                sx={{
                  bgcolor: '#dcfce7',
                  color: '#166534',
                  fontWeight: 600,
                }}
                icon={<TrendingUp sx={{ fontSize: 16 }} />}
              />
            ) : (
              <Chip
                label={`${position.profitLossPercent.toFixed(2)}%`}
                size="small"
                sx={{
                  bgcolor: '#fee2e2',
                  color: '#991b1b',
                  fontWeight: 600,
                }}
                icon={<TrendingDown sx={{ fontSize: 16 }} />}
              />
            )}
          </Box>

          <Grid2 container spacing={2} sx={{ mb: 2 }}>
            <Grid2 size={6}>
              <Typography variant="caption" color="text.secondary">
                持股数量
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 600 }}>
                {position.shares} 股
              </Typography>
            </Grid2>
            <Grid2 size={6}>
              <Typography variant="caption" color="text.secondary">
                成本价
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 600 }}>
                ¥{position.averagePrice.toFixed(2)}
              </Typography>
            </Grid2>
            <Grid2 size={6}>
              <Typography variant="caption" color="text.secondary">
                当前价格
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 600 }}>
                ¥{position.currentPrice.toFixed(2)}
              </Typography>
            </Grid2>
            <Grid2 size={6}>
              <Typography variant="caption" color="text.secondary">
                持仓市值
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 600 }}>
                ¥{position.totalValue.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </Typography>
            </Grid2>
          </Grid2>

          <Box sx={{ p: 2, bgcolor: position.profitLoss >= 0 ? '#dcfce7' : '#fee2e2', borderRadius: 2, mb: 2 }}>
            <Typography variant="caption" color="text.secondary" display="block">
              盈亏金额
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: 700, color: position.profitLoss >= 0 ? '#166534' : '#991b1b' }}>
              {position.profitLoss >= 0 ? '+' : ''}¥{position.profitLoss.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </Typography>
          </Box>

          <Button
            fullWidth
            variant="outlined"
            color="error"
            startIcon={<Sell />}
            onClick={() => {
              setSelectedStock(stocks.find(s => s.symbol === position.symbol) || null);
              setSellDialog(true);
            }}
            sx={{ fontWeight: 600 }}
          >
            卖出
          </Button>
        </CardContent>
      </Card>
    </Grid2>
  ));

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 700, color: 'primary.main' }}>
        我的持仓
      </Typography>

      <Grid2 container spacing={3} sx={{ mb: 3 }}>
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <Card sx={{ height: '100%', bgcolor: 'primary.main', color: 'white' }}>
            <CardContent>
              <Typography sx={{ fontSize: '0.875rem', mb: 1, opacity: 0.9 }}>
                总资产
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                ¥{portfolio.totalValue.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </Typography>
            </CardContent>
          </Card>
        </Grid2>
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <Card sx={{ height: '100%', bgcolor: '#10b981', color: 'white' }}>
            <CardContent>
              <Typography sx={{ fontSize: '0.875rem', mb: 1, opacity: 0.9 }}>
                可用现金
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                ¥{portfolio.cash.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </Typography>
            </CardContent>
          </Card>
        </Grid2>
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <Card sx={{ height: '100%', bgcolor: portfolio.totalProfitLoss >= 0 ? '#10b981' : '#ef4444', color: 'white' }}>
            <CardContent>
              <Typography sx={{ fontSize: '0.875rem', mb: 1, opacity: 0.9 }}>
                总盈亏
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                {portfolio.totalProfitLoss >= 0 ? '+' : ''}¥{portfolio.totalProfitLoss.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </Typography>
            </CardContent>
          </Card>
        </Grid2>
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <Card sx={{ height: '100%', bgcolor: portfolio.totalProfitLossPercent >= 0 ? '#10b981' : '#ef4444', color: 'white' }}>
            <CardContent>
              <Typography sx={{ fontSize: '0.875rem', mb: 1, opacity: 0.9 }}>
                盈亏比例
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                {portfolio.totalProfitLossPercent >= 0 ? '+' : ''}{portfolio.totalProfitLossPercent.toFixed(2)}%
              </Typography>
            </CardContent>
          </Card>
        </Grid2>
      </Grid2>

      {portfolio.stocks.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 8 }}>
            <ShoppingCart sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
              暂无持仓
            </Typography>
            <Typography variant="body2" color="text.secondary">
              前往市场页面购买您心仪的股票
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <Grid2 container spacing={2}>
          {positionCards}
        </Grid2>
      )}

      <Dialog open={sellDialog} onClose={() => setSellDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            卖出 {selectedStock?.name} ({selectedStock?.symbol})
          </Typography>
          <Typography variant="body2" color="text.secondary">
            当前价格: ¥{selectedStock?.price.toFixed(2)}
          </Typography>
        </DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="股数"
            type="number"
            value={shares}
            onChange={(e) => setShares(e.target.value)}
            placeholder="输入股数"
            sx={{ mt: 2 }}
          />
          {selectedStock && shares && (
            <Box sx={{ mt: 2, p: 2, bgcolor: '#f8fafc', borderRadius: 2 }}>
              <Typography variant="body2">
                预计金额: ¥{(selectedStock.price * parseInt(shares || '0')).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSellDialog(false)} variant="outlined">
            取消
          </Button>
          <Button onClick={handleSell} variant="contained" color="error">
            卖出
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
