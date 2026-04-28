import http from 'http';
import app from './app.js';
import { setupWebSocket } from './websocket/ws.js';
import { connectDB } from './config/db.js';
import dotenv from 'dotenv';
dotenv.config();

const PORT = process.env.PORT || 5000;
connectDB();
const server = http.createServer(app);

// Initialize WebSocket Server
setupWebSocket(server);

server.listen(PORT, () => {
    console.log(`CrisisSync Backend is running on port ${PORT}`);
});
