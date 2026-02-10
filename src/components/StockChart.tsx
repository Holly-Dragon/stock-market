import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Box, Typography, Chip } from '@mui/material';
import { Stock } from '../types';
import { useState, useMemo } from 'react';

interface StockChartProps {
  stocks: Stock[];
}

export default function StockChart({ stocks }: StockChartProps) {
  if (stocks.length === 0 || !stocks[0]?.history || stocks[0].history.length === 0) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
        <Box sx={{ textAlign: 'center', color: 'text.secondary' }}>
          暂无数据
        </Box>
      </Box>
    );
  }

  const [visibleStocks, setVisibleStocks] = useState<Set<string>>(new Set(stocks.map(s => s.symbol)));

  const toggleStock = (symbol: string) => {
    const newVisible = new Set(visibleStocks);
    if (newVisible.has(symbol)) {
      newVisible.delete(symbol);
    } else {
      newVisible.add(symbol);
    }
    setVisibleStocks(newVisible);
  };

  const visibleStocksData = stocks.filter(s => visibleStocks.has(s.symbol));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <Box sx={{
          bgcolor: 'white',
          border: '1px solid #e2e8f0',
          borderRadius: 2,
          p: 2,
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
          minWidth: 200,
        }}>
          <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
            {label}
          </Typography>
          {payload.map((entry: any, index: number) => (
            <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: entry.color }} />
              <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 500 }}>
                {entry.name}: ¥{entry.value.toFixed(2)}
              </Typography>
            </Box>
          ))}
        </Box>
      );
    }
    return null;
  };

  const colors = ['#7c3aed', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#06b6d4', '#8b5cf6', '#84cc16', '#f97316'];

  const chartData = useMemo(() => {
    if (visibleStocksData.length === 0) return [];
    
    return stocks[0].history.map((item, index) => {
      const dataPoint: any = {
        time: item.time,
      };
      visibleStocksData.forEach(stock => {
        const historyIndex = Math.min(index, stock.history.length - 1);
        dataPoint[stock.symbol] = stock.history[historyIndex]?.price || 0;
      });
      return dataPoint;
    });
  }, [stocks, visibleStocksData]);

  return (
    <Box sx={{ width: '100%', height: '100%' }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mb: 2.5, p: 2, bgcolor: '#f8fafc', borderRadius: 2 }}>
        {stocks.map((stock, index) => (
          <Chip
            key={stock.symbol}
            label={stock.symbol}
            onClick={() => toggleStock(stock.symbol)}
            size="small"
            sx={{
              bgcolor: visibleStocks.has(stock.symbol) ? colors[index % colors.length] : '#e2e8f0',
              color: visibleStocks.has(stock.symbol) ? 'white' : '#64748b',
              fontWeight: 600,
              fontSize: '0.75rem',
              height: 28,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              opacity: visibleStocks.has(stock.symbol) ? 1 : 0.6,
              '&:hover': {
                transform: 'scale(1.05)',
                bgcolor: visibleStocks.has(stock.symbol) ? colors[index % colors.length] : '#cbd5e1',
              },
            }}
          />
        ))}
      </Box>
      <ResponsiveContainer width="100%" height={340}>
        <LineChart 
          data={chartData} 
          margin={{ top: 10, right: 30, left: 20, bottom: 10 }}
        >
          <CartesianGrid 
            strokeDasharray="3 3" 
            stroke="#e2e8f0" 
            vertical={true}
            horizontal={true}
          />
          <XAxis 
            dataKey="time" 
            stroke="#64748b"
            fontSize={11}
            tickLine={false}
            axisLine={{ stroke: '#cbd5e1' }}
            dy={10}
          />
          <YAxis 
            stroke="#64748b"
            fontSize={11}
            tickLine={false}
            axisLine={{ stroke: '#cbd5e1' }}
            domain={['auto', 'auto']}
            tickFormatter={(value) => `¥${value.toFixed(0)}`}
            dx={-10}
          />
          <Tooltip 
            content={<CustomTooltip />}
            cursor={{ stroke: '#7c3aed', strokeWidth: 1, strokeDasharray: '3 3' }}
            isAnimationActive={true}
          />
          <Legend 
            content={() => null}
          />
          {visibleStocksData.map((stock, index) => {
            const colorIndex = stocks.findIndex(s => s.symbol === stock.symbol);
            return (
              <Line
                key={stock.symbol}
                type="monotone"
                dataKey={stock.symbol}
                name={stock.symbol}
                stroke={colors[colorIndex % colors.length]}
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 5, fill: colors[colorIndex % colors.length], strokeWidth: 0 }}
                isAnimationActive={true}
                animationDuration={500}
              />
            );
          })}
        </LineChart>
      </ResponsiveContainer>
    </Box>
  );
}
