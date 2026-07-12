import express from 'express';
import http from 'http';
import cors from 'cors';
import dotenv from 'dotenv';
import { Server } from 'socket.io';
import { PrismaClient } from '@prisma/client';
import { setupSockets } from './sockets';
import authRoutes from './routes/auth';

dotenv.config();

const app = express();
const server = http.createServer(app);
export const prisma = new PrismaClient();

// Socket.io configuration
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000'
}));
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);

app.get('/api/live-stats', (req, res) => {
  // Placeholder for real-time stats, ideally fetched from Redis
  res.json({
    male: 12458,
    female: 8213,
    searching: 1239,
    countries: 145,
    activeCalls: 2314
  });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Initialize Redis and Sockets
import { initRedis } from './services/matcher';

initRedis().then(() => {
  setupSockets(io);
  const PORT = process.env.PORT || 5000;
  server.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
}).catch(console.error);
