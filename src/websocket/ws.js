import { WebSocketServer } from 'ws';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
dotenv.config();

export const activeClients = new Map();

export const setupWebSocket = (server) => {
    const wss = new WebSocketServer({ server, path: '/api/v1/live/notifications' });

    wss.on('connection', (ws, req) => {
        // Authenticate via query param or header
        const url = new URL(req.url, `ws://${req.headers.host}`);
        const token = url.searchParams.get('token');

        if (!token) {
            ws.close(1008, 'Token required');
            return;
        }

        try {
            const user = jwt.verify(token, process.env.JWT_SECRET);
            ws.userId = user.id;
            activeClients.set(user.id, ws);

            ws.on('close', () => {
                activeClients.delete(user.id);
            });
            
            ws.on('error', console.error);
        } catch (err) {
            ws.close(1008, 'Invalid token');
        }
    });

    return wss;
};

export const sendNotificationToUser = (userId, payload) => {
    const ws = activeClients.get(userId);
    if (ws && ws.readyState === 1) {
        ws.send(JSON.stringify(payload));
    }
};
