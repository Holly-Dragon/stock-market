import { useEffect, useState } from 'react';
import { Box, Container, Grid2, Card, CardContent, Typography, Chip, LinearProgress } from '@mui/material';
import { TrendingUp, TrendingDown, AccountBalanceWallet, ShowChart } from '@mui/icons-material';
import { Stock, Portfolio } from '../types';
import { portfolioManager } from '../utils/portfolioManager';
import StockChart from './StockChart';

interface DashboardProps {
  stocks: Stock[];
}

export default function Dashboard({ stocks }: DashboardProps) {
  const [portfolio, setPortfolio] = useState<Portfolio>(portfolioManager.getPortfolio());
  const [selectedStock, setSelectedStock] = useState<Stock | null>(stocks[0] || null);

  useEffect(() => {
    setPortfolio(portfolioManager.getPortfolio());
  }, [stocks]);

  const topGainers = [...stocks]
    .sort((a, b) => b.changePercent - a.changePercent)
    .slice(0, 3);

  const topLosers = [...stocks]
    .sort((a, b) => a.changePercent - b.changePercent)
    .slice(0, 3);

  const StatCard = ({ title, value, icon: Icon, color }: { title: string; value: string; icon: any; color: string }) => (
    <Card sx={{ height: '100%', transition: 'all 0.3s ease', '&:hover': { transform: 'translateY(-4px)', boxShadow: 3 } }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography color="text.secondary" sx={{ fontSize: '0.875rem', mb: 1 }}>
              {title}
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 700, color }}>
              {value}
            </Typography>
          </Box>
          <Icon sx={{ fontSize: 48, opacity: 0.15, color }} />
        </Box>
      </CardContent>
    </Card>
  );

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 700, color: 'primary.main' }}>
        仪表盘
      </Typography>

      <Grid2 container spacing={3} sx={{ mb: 3 }}>
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="总资产"
            value={`¥${portfolio.totalValue.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
            icon={AccountBalanceWallet}
            color="primary.main"
          />
        </Grid2>
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="可用现金"
            value={`¥${portfolio.cash.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
            icon={AccountBalanceWallet}
            color="success.main"
          />
        </Grid2>
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="总盈亏"
            value={`${portfolio.totalProfitLoss >= 0 ? '+' : ''}${portfolio.totalProfitLoss.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
            icon={ShowChart}
            color={portfolio.totalProfitLoss >= 0 ? 'success.main' : 'error.main'}
          />
        </Grid2>
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="盈亏比例"
            value={`${portfolio.totalProfitLossPercent >= 0 ? '+' : ''}${portfolio.totalProfitLossPercent.toFixed(2)}%`}
            icon={ShowChart}
            color={portfolio.totalProfitLossPercent >= 0 ? 'success.main' : 'error.main'}
          />
        </Grid2>
      </Grid2>

      <Grid2 container spacing={3} sx={{ mb: 3 }}>
        <Grid2 size={{ xs: 12, lg: 8 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  市场概览
                </Typography>
              </Box>
              <Box sx={{ height: 400 }}>
                <StockChart stocks={stocks} />
              </Box>
            </CardContent>
          </Card>
        </Grid2>
        <Grid2 size={{ xs: 12, lg: 4 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                涨跌幅排行
              </Typography>
              
              <Typography variant="subtitle2" sx={{ mb: 1, color: 'success.main', fontWeight: 600 }}>
                领涨
              </Typography>
              {topGainers.map((stock) => (
                <Box key={stock.symbol} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 1.5, borderBottom: '1px solid #f1f5f9' }}>
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {stock.symbol}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {stock.name}
                    </Typography>
                  </Box>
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
                </Box>
              ))}

              <Typography variant="subtitle2" sx={{ mt: 2, mb: 1, color: 'error.main', fontWeight: 600 }}>
                领跌
              </Typography>
              {topLosers.map((stock) => (
                <Box key={stock.symbol} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 1.5, borderBottom: '1px solid #f1f5f9' }}>
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {stock.symbol}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {stock.name}
                    </Typography>
                  </Box>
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
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid2>
      </Grid2>

      <Card>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
            资产配置
          </Typography>
          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
              现金占比
            </Typography>
            <LinearProgress
              variant="determinate"
              value={(portfolio.cash / portfolio.totalValue) * 100}
              sx={{
                height: 10,
                borderRadius: 5,
                bgcolor: '#e2e8f0',
                '& .MuiLinearProgress-bar': {
                  bgcolor: 'primary.main',
                },
              }}
            />
            <Typography variant="caption" color="text.secondary">
              {((portfolio.cash / portfolio.totalValue) * 100).toFixed(2)}%
            </Typography>
          </Box>
          <Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
              股票占比
            </Typography>
            <LinearProgress
              variant="determinate"
              value={((portfolio.totalValue - portfolio.cash) / portfolio.totalValue) * 100}
              sx={{
                height: 10,
                borderRadius: 5,
                bgcolor: '#e2e8f0',
                '& .MuiLinearProgress-bar': {
                  bgcolor: 'secondary.main',
                },
              }}
            />
            <Typography variant="caption" color="text.secondary">
              {(((portfolio.totalValue - portfolio.cash) / portfolio.totalValue) * 100).toFixed(2)}%
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Container>
  );
}
