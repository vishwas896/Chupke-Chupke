import { createClient } from 'redis';
import { Server } from 'socket.io';
import { v4 as uuidv4 } from 'uuid';

export const redisClient = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379'
});

redisClient.on('error', (err) => console.log('Redis Client Error', err));

export const initRedis = async () => {
  await redisClient.connect();
  console.log('Redis connected successfully');
};

export const addToQueue = async (
  userId: string, 
  socketId: string, 
  preference: string, 
  userGender: string, 
  io: Server
) => {
  const queueKey = `queue:${preference}`; // e.g. queue:everyone, queue:male, queue:female
  const userPayload = JSON.stringify({ userId, socketId, userGender });

  // Add user to the preferred queue
  await redisClient.lPush(queueKey, userPayload);
  
  // Try to match immediately
  await tryMatch(preference, io);
};

export const tryMatch = async (preference: string, io: Server) => {
  // Complex matching logic would iterate through queues based on preferences
  // For MVP: simple matching in the 'everyone' queue
  const queueKey = `queue:${preference}`;
  const length = await redisClient.lLen(queueKey);

  if (length >= 2) {
    const user1Raw = await redisClient.rPop(queueKey);
    const user2Raw = await redisClient.rPop(queueKey);

    if (user1Raw && user2Raw) {
      const user1 = JSON.parse(user1Raw);
      const user2 = JSON.parse(user2Raw);

      const roomId = uuidv4();

      // Make both join the socket room
      const sockets = await io.fetchSockets();
      const s1 = sockets.find(s => s.id === user1.socketId);
      const s2 = sockets.find(s => s.id === user2.socketId);

      if (s1 && s2) {
        s1.join(roomId);
        s2.join(roomId);

        // Notify both users
        io.to(roomId).emit('matched', { roomId, peerId: user2.socketId }, { socketId: s1.id });
        s1.emit('matched', { roomId, peerId: user2.userId, isInitiator: true });
        s2.emit('matched', { roomId, peerId: user1.userId, isInitiator: false });
        
        console.log(`Matched ${user1.userId} with ${user2.userId} in room ${roomId}`);
      } else {
        // If one of the sockets disconnected, put the active one back in queue
        if (s1) await redisClient.lPush(queueKey, user1Raw);
        if (s2) await redisClient.lPush(queueKey, user2Raw);
      }
    }
  }
};

export const removeFromQueue = async (socketId: string) => {
  // In a real application, you'd iterate through known queues and remove the element
  // or use a more efficient data structure (like Sorted Sets) to manage queues.
  // This is simplified for MVP.
  const queues = ['queue:everyone', 'queue:male', 'queue:female'];
  for (const q of queues) {
    const elements = await redisClient.lRange(q, 0, -1);
    for (const el of elements) {
      const parsed = JSON.parse(el);
      if (parsed.socketId === socketId) {
        await redisClient.lRem(q, 1, el);
      }
    }
  }
};
