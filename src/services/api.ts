import { io, Socket } from 'socket.io-client';

const API_BASE = window.location.hostname === 'localhost'
    ? 'http://localhost:3001'
    : `http://${window.location.hostname}:3001`;

export const api = {
    async getAllTransactions() {
        const response = await fetch(`${API_BASE}/api/transactions/all`);
        return response.json();
    },

    async createTransaction(transaction: any) {
        const response = await fetch(`${API_BASE}/api/transactions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(transaction)
        });
        return response.json();
    }
};

let socket: Socket | null = null;

export function initSocket() {
    if (socket?.connected) {
        return socket;
    }

    socket = io(API_BASE);

    socket.on('connect', () => {
        console.log('Connected to server');
    });

    socket.on('disconnect', () => {
        console.log('Disconnected from server');
    });

    socket.on('transaction', (transaction: any) => {
        console.log('New transaction received:', transaction);
        window.dispatchEvent(new CustomEvent('new-transaction', { detail: transaction }));
    });

    return socket;
}

export function disconnectSocket() {
    if (socket) {
        socket.disconnect();
        socket = null;
    }
}

export { socket };
