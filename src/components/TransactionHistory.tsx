import { useEffect, useState } from 'react';
import { Box, Container, Card, CardContent, Typography, Grid2, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper } from '@mui/material';
import { TrendingUp, TrendingDown, Receipt } from '@mui/icons-material';
import { Transaction } from '../types';
import { api } from '../services/api';

export default function TransactionHistory() {
    const [transactions, setTransactions] = useState<Transaction[]>([]);

    const fetchTransactions = async () => {
        try {
            const data = await api.getAllTransactions();
            setTransactions(data || []);
        } catch (error) {
            console.error('Failed to fetch transactions:', error);
        }
    };

    useEffect(() => {
        fetchTransactions();

        const interval = setInterval(fetchTransactions, 5000);
        return () => clearInterval(interval);
    }, []);

    const handleNewTransaction = (event: Event) => {
        const customEvent = event as CustomEvent;
        if (customEvent.detail) {
            setTransactions(prev => [customEvent.detail, ...prev].slice(0, 100));
        }
    };

    useEffect(() => {
        window.addEventListener('new-transaction', handleNewTransaction);
        return () => window.removeEventListener('new-transaction', handleNewTransaction);
    }, []);

    const StatCard = ({ title, value, color, icon }: { title: string; value: string; color: string; icon: React.ReactNode }) => (
        <Card sx={{ height: '100%', bgcolor: color, color: 'white', transition: 'all 0.3s ease', '&:hover': { transform: 'translateY(-4px)', boxShadow: 3 } }}>
            <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box>
                        <Typography sx={{ fontSize: '0.875rem', mb: 1, opacity: 0.9 }}>
                            {title}
                        </Typography>
                        <Typography variant="h4" sx={{ fontWeight: 700 }}>
                            {value}
                        </Typography>
                    </Box>
                    {icon}
                </Box>
            </CardContent>
        </Card>
    );

    const buyTransactions = transactions.filter(t => t.type === 'buy');
    const sellTransactions = transactions.filter(t => t.type === 'sell');
    const totalBuyVolume = buyTransactions.reduce((sum, t) => sum + t.total, 0);
    const totalSellVolume = sellTransactions.reduce((sum, t) => sum + t.total, 0);

    return (
        <Container maxWidth="xl" sx={{ py: 3 }}>
            <Typography variant="h4" sx={{ mb: 3, fontWeight: 700, color: 'primary.main' }}>
                交易记录
            </Typography>

            <Grid2 container spacing={3} sx={{ mb: 3 }}>
                <Grid2 size={{ xs: 12, sm: 4 }}>
                    <StatCard
                        title="总交易次数"
                        value={transactions.length.toString()}
                        color="primary.main"
                        icon={<TrendingUp sx={{ fontSize: 48, opacity: 0.3 }} />}
                    />
                </Grid2>
                <Grid2 size={{ xs: 12, sm: 4 }}>
                    <StatCard
                        title="总买入金额"
                        value={`¥${totalBuyVolume.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                        color="#10b981"
                        icon={<TrendingUp sx={{ fontSize: 48, opacity: 0.3 }} />}
                    />
                </Grid2>
                <Grid2 size={{ xs: 12, sm: 4 }}>
                    <StatCard
                        title="总卖出金额"
                        value={`¥${totalSellVolume.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                        color="#ef4444"
                        icon={<TrendingDown sx={{ fontSize: 48, opacity: 0.3 }} />}
                    />
                </Grid2>
            </Grid2>

            <Card>
                <CardContent>
                    <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                        交易记录列表
                    </Typography>

                    {transactions.length === 0 ? (
                        <Box sx={{ textAlign: 'center', py: 8 }}>
                            <Receipt sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
                            <Typography variant="body1" color="text.secondary">
                                暂无交易记录，快来开始第一笔交易吧！
                            </Typography>
                        </Box>
                    ) : (
                        <TableContainer component={Paper} elevation={0}>
                            <Table>
                                <TableHead>
                                    <TableRow sx={{ bgcolor: '#f8fafc' }}>
                                        <TableCell sx={{ fontWeight: 600 }}>时间</TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>类型</TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>股票</TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>股数</TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>价格</TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>总额</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {transactions.map((transaction) => (
                                        <TableRow
                                            key={transaction.id}
                                            sx={{ '&:last-child td, &:last-child th': { border: 0 }, '&:hover': { bgcolor: '#f8fafc' } }}
                                        >
                                            <TableCell sx={{ fontSize: '0.875rem' }}>
                                                {transaction.timestamp}
                                            </TableCell>
                                            <TableCell>
                                                <Box
                                                    sx={{
                                                        display: 'inline-block',
                                                        px: 2,
                                                        py: 0.5,
                                                        borderRadius: 1,
                                                        bgcolor: transaction.type === 'buy' ? '#dcfce7' : '#fee2e2',
                                                        color: transaction.type === 'buy' ? '#166534' : '#991b1b',
                                                        fontWeight: 600,
                                                        fontSize: '0.875rem'
                                                    }}
                                                >
                                                    {transaction.type === 'buy' ? '买入' : '卖出'}
                                                </Box>
                                            </TableCell>
                                            <TableCell>
                                                <Box>
                                                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                                        {transaction.symbol}
                                                    </Typography>
                                                    <Typography variant="caption" color="text.secondary">
                                                        {transaction.name}
                                                    </Typography>
                                                </Box>
                                            </TableCell>
                                            <TableCell sx={{ fontWeight: 600 }}>
                                                {transaction.shares}
                                            </TableCell>
                                            <TableCell sx={{ fontWeight: 600 }}>
                                                ¥{transaction.price.toFixed(2)}
                                            </TableCell>
                                            <TableCell sx={{ fontWeight: 600 }}>
                                                ¥{transaction.total.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}
                </CardContent>
            </Card>
        </Container>
    );
}
