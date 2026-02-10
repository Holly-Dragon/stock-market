import { useState, useEffect } from 'react';
import { ThemeProvider, CssBaseline, Box } from '@mui/material';
import { AppBar } from '@mui/material';
import { Toolbar, Typography, IconButton, Badge } from '@mui/material';
import HomeIcon from '@mui/icons-material/Home';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import HistoryIcon from '@mui/icons-material/History';
import theme from './theme';
import { stockDataGenerator } from './utils/stockDataGenerator';
import { portfolioManager } from './utils/portfolioManager';
import { initSocket } from './services/api';
import Dashboard from './components/Dashboard';
import MarketView from './components/MarketView';
import PortfolioView from './components/PortfolioView';
import TransactionHistory from './components/TransactionHistory';

type TabType = 'dashboard' | 'market' | 'portfolio' | 'history';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [stocks, setStocks] = useState(stockDataGenerator.getStocks());

  useEffect(() => {
    // Initialize WebSocket connection
    initSocket();

    const interval = setInterval(() => {
      const newStocks = stockDataGenerator.getStocks();
      setStocks(newStocks);

      newStocks.forEach(stock => {
        portfolioManager.updateStockPrices(stock.symbol, stock.price);
      });
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard stocks={stocks} />;
      case 'market':
        return <MarketView stocks={stocks} />;
      case 'portfolio':
        return <PortfolioView stocks={stocks} />;
      case 'history':
        return <TransactionHistory />;
      default:
        return <Dashboard stocks={stocks} />;
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', bgcolor: '#f8fafc' }}>
        <AppBar
          position="fixed"
          sx={{
            bgcolor: 'primary.main',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          }}
        >
          <Toolbar>
            <TrendingUpIcon sx={{ mr: 2, fontSize: 28 }} />
            <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 700 }}>
              模拟股票交易平台
            </Typography>
          </Toolbar>
        </AppBar>

        <Toolbar />

        <Box sx={{ display: 'flex', position: 'fixed', top: 64, left: 0, right: 0, zIndex: 1000, bgcolor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
          <Box sx={{ display: 'flex', justifyContent: 'center', width: '100%', maxWidth: '100%' }}>
            <Box sx={{ display: 'flex', gap: 0.5, p: 1 }}>
              <IconButton
                onClick={() => setActiveTab('dashboard')}
                sx={{
                  color: activeTab === 'dashboard' ? 'primary.main' : 'text.secondary',
                  bgcolor: activeTab === 'dashboard' ? 'primary.light' : 'transparent',
                  borderRadius: 2,
                  px: 3,
                }}
              >
                <HomeIcon />
              </IconButton>
              <IconButton
                onClick={() => setActiveTab('market')}
                sx={{
                  color: activeTab === 'market' ? 'primary.main' : 'text.secondary',
                  bgcolor: activeTab === 'market' ? 'primary.light' : 'transparent',
                  borderRadius: 2,
                  px: 3,
                }}
              >
                <TrendingUpIcon />
              </IconButton>
              <IconButton
                onClick={() => setActiveTab('portfolio')}
                sx={{
                  color: activeTab === 'portfolio' ? 'primary.main' : 'text.secondary',
                  bgcolor: activeTab === 'portfolio' ? 'primary.light' : 'transparent',
                  borderRadius: 2,
                  px: 3,
                }}
              >
                <AccountBalanceWalletIcon />
              </IconButton>
              <IconButton
                onClick={() => setActiveTab('history')}
                sx={{
                  color: activeTab === 'history' ? 'primary.main' : 'text.secondary',
                  bgcolor: activeTab === 'history' ? 'primary.light' : 'transparent',
                  borderRadius: 2,
                  px: 3,
                }}
              >
                <HistoryIcon />
              </IconButton>
            </Box>
          </Box>
        </Box>

        <Box sx={{ pt: 16, pb: 2 }}>
          {renderContent()}
        </Box>
      </Box>
    </ThemeProvider>
  );
}
