import sqlite3 from 'sqlite3';
import { open, Database } from 'sqlite';

let db: Database | null = null;

export async function initDatabase() {
    const dbPath = process.env.DB_PATH || '/app/data/stock-trader.db';

    // 确保数据目录存在
    const fs = await import('fs/promises');
    const path = require('path');
    const dbDir = path.dirname(dbPath);

    try {
        await fs.mkdir(dbDir, { recursive: true });
    } catch (err) {
        console.log('Data directory check:', err);
    }

    db = await open({
        filename: dbPath,
        driver: sqlite3.Database
    });

    await db.exec(`
        CREATE TABLE IF NOT EXISTS transactions (
            id TEXT PRIMARY KEY,
            type TEXT NOT NULL CHECK(type IN ('buy', 'sell')),
            symbol TEXT NOT NULL,
            name TEXT NOT NULL,
            shares INTEGER NOT NULL,
            price REAL NOT NULL,
            total REAL NOT NULL,
            timestamp TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_transactions_timestamp ON transactions(timestamp DESC);
    `);

    console.log('Database initialized successfully');
}

export function getDatabase(): Database {
    if (!db) {
        throw new Error('Database not initialized');
    }
    return db;
}
