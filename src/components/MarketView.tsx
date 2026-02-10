import { useState } from 'react';
import { Box, Container, Card, CardContent, Typography, TextField, Chip, Button, Dialog, DialogTitle, DialogContent, DialogActions, Grid2, MenuItem } from '@mui/material';
import { TrendingUp, TrendingDown, Search } from '@mui/icons-material';
import { Stock } from '../types';
import { portfolioManager } from '../utils/portfolioManager';
import StockChart from './StockChart';

interface MarketViewProps {
  stocks: Stock[];
}

export default function MarketView({ stocks }: MarketViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null);
  const [orderDialog, setOrderDialog] = useState(false);
  const [orderType, setOrderType] = useState<'buy' | 'sell'>('buy');
  const [shares, setShares] = useState('');
  const [orderFormType, setOrderFormType] = useState<'market' | 'limit'>('market');
  const [limitPrice, setLimitPrice] = useState('');

  const filteredStocks = stocks.filter(
    (stock) =>
      stock.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
      stock.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleStockClick = (stock: Stock) => {
    setSelectedStock(stock);
    setOrderDialog(true);
  };

  const handleOrder = () => {
    if (!selectedStock) return;

    const sharesNum = parseInt(shares);
    if (!sharesNum || sharesNum <= 0) return;

    const price = orderFormType === 'market' ? selectedStock.price : parseFloat(limitPrice);
    if (orderFormType === 'limit' && (!price || price <= 0)) return;

    if (orderType === 'buy') {
      portfolioManager.buyStock(selectedStock.symbol, selectedStock.name, price, sharesNum);
    } else {
      portfolioManager.sellStock(selectedStock.symbol, selectedStock.name, price, sharesNum);
    }

    setOrderDialog(false);
    setShares('');
    setLimitPrice('');
  };

  const sectors = ['全部', ...Array.from(new Set(stocks.map(s => s.sector)))];
  const [selectedSector, setSelectedSector] = useState('全部');

  const filteredBySector = selectedSector === '全部' 
    ? filteredStocks 
    : filteredStocks.filter(s => s.sector === selectedSector);

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 700, color: 'primary.main' }}>
        市场行情
      </Typography>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid2 container spacing={2} alignItems="center">
            <Grid2 size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                placeholder="搜索股票代码或名称"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />,
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  },
                }}
              />
            </Grid2>
            <Grid2 size={{ xs: 12, md: 6 }}>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {sectors.map((sector) => (
                  <Chip
                    key={sector}
                    label={sector}
                    onClick={() => setSelectedSector(sector)}
                    sx={{
                      bgcolor: selectedSector === sector ? 'primary.main' : '#f1f5f9',
                      color: selectedSector === sector ? 'white' : 'text.primary',
                      fontWeight: 600,
                      '&:hover': {
                        bgcolor: selectedSector === sector ? 'primary.dark' : '#e2e8f0',
                      },
                    }}
                  />
                ))}
              </Box>
            </Grid2>
          </Grid2>
        </CardContent>
      </Card>

      {selectedStock && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
              {selectedStock.name} ({selectedStock.symbol})
            </Typography>
            <Box sx={{ height: 300 }}>
              <StockChart stocks={[selectedStock]} />
            </Box>
          </CardContent>
        </Card>
      )}

      <Grid2 container spacing={2}>
        {filteredBySector.map((stock) => (
          <Grid2 key={stock.symbol} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
            <Card
              sx={{
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                '&:hover': { transform: 'translateY(-4px)', boxShadow: 3 },
              }}
              onClick={() => handleStockClick(stock)}
            >
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                      {stock.symbol}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {stock.name}
                    </Typography>
                  </Box>
                  <Chip
                    label={stock.sector}
                    size="small"
                    sx={{
                      bgcolor: '#f1f5f9',
                      color: 'text.secondary',
                      fontSize: '0.75rem',
                    }}
                  />
                </Box>
                
                <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
                  ¥{stock.price.toFixed(2)}
                </Typography>
                
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {stock.changePercent >= 0 ? (
                    <Chip
                      label={`+${stock.changePercent.toFixed(2)}%`}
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
                      label={`${stock.changePercent.toFixed(2)}%`}
                      size="small"
                      sx={{
                        bgcolor: '#fee2e2',
                        color: '#991b1b',
                        fontWeight: 600,
                      }}
                      icon={<TrendingDown sx={{ fontSize: 16 }} />}
                    />
                  )}
                  <Typography variant="caption" color="text.secondary">
                    ¥{stock.change >= 0 ? '+' : ''}{stock.change.toFixed(2)}
                  </Typography>
                </Box>

                <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid #f1f5f9' }}>
                  <Typography variant="caption" color="text.secondary" display="block">
                    成交量: {stock.volume.toLocaleString()}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" display="block">
                    市值: ¥{(stock.marketCap / 100000000).toFixed(2)}亿
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid2>
        ))}
      </Grid2>

      <Dialog
        open={orderDialog}
        onClose={() => setOrderDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            {selectedStock?.name} ({selectedStock?.symbol})
          </Typography>
          <Typography variant="body2" color="text.secondary">
            当前价格: ¥{selectedStock?.price.toFixed(2)}
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
            <Button
              fullWidth
              variant={orderType === 'buy' ? 'contained' : 'outlined'}
              color="success"
              onClick={() => setOrderType('buy')}
              sx={{ fontWeight: 600 }}
            >
              买入
            </Button>
            <Button
              fullWidth
              variant={orderType === 'sell' ? 'contained' : 'outlined'}
              color="error"
              onClick={() => setOrderType('sell')}
              sx={{ fontWeight: 600 }}
            >
              卖出
            </Button>
          </Box>

          <TextField
            fullWidth
            label="订单类型"
            select
            value={orderFormType}
            onChange={(e) => setOrderFormType(e.target.value as 'market' | 'limit')}
            sx={{ mb: 2 }}
          >
            <MenuItem value="market">市价单</MenuItem>
            <MenuItem value="limit">限价单</MenuItem>
          </TextField>

          {orderFormType === 'limit' && (
            <TextField
              fullWidth
              label="限价"
              type="number"
              value={limitPrice}
              onChange={(e) => setLimitPrice(e.target.value)}
              sx={{ mb: 2 }}
            />
          )}

          <TextField
            fullWidth
            label="股数"
            type="number"
            value={shares}
            onChange={(e) => setShares(e.target.value)}
            placeholder="输入股数"
          />

          {shares && (
            <Box sx={{ mt: 2, p: 2, bgcolor: '#f8fafc', borderRadius: 2 }}>
              <Typography variant="body2">
                预计金额: ¥{((selectedStock?.price || 0) * parseInt(shares || '0')).toFixed(2)}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOrderDialog(false)} variant="outlined">
            取消
          </Button>
          <Button onClick={handleOrder} variant="contained" color="primary">
            {orderType === 'buy' ? '买入' : '卖出'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
