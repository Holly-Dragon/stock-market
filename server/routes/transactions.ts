import { Router, Request, Response } from 'express';
import { getDatabase } from '../database';

const router = Router();

router.get('/all', async (req: Request, res: Response) => {
    try {
        const db = getDatabase();
        const transactions = await db.all('SELECT * FROM transactions ORDER BY timestamp DESC');
        res.json(transactions);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch transactions' });
    }
});

router.post('/', async (req: Request, res: Response) => {
    try {
        const { id, type, symbol, name, shares, price, total, timestamp } = req.body;

        if (!id || !type || !symbol || !shares || !price) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const db = getDatabase();
        await db.run(
            `INSERT INTO transactions (id, type, symbol, name, shares, price, total, timestamp)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [id, type, symbol, name, shares, price, total, timestamp]
        );

        const transaction = await db.get('SELECT * FROM transactions WHERE id = ?', [id]);

        const { broadcastTransaction } = await import('../index');
        broadcastTransaction(transaction);

        res.status(201).json(transaction);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create transaction' });
    }
});

router.delete('/:id', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const db = getDatabase();
        await db.run('DELETE FROM transactions WHERE id = ?', [id]);
        res.json({ message: 'Transaction deleted' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete transaction' });
    }
});

export default router;
