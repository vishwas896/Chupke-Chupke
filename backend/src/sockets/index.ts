import { Server, Socket } from 'socket.io';
import { prisma } from '../index';
import { addToQueue, removeFromQueue } from '../services/matcher';

export const setupSockets = (io: Server) => {
  io.on('connection', (socket: Socket) => {
    console.log(`User connected: ${socket.id}`);

    socket.on('userJoined', async (data: { userId: string }) => {
      try {
        await prisma.session.create({
          data: {
            userId: data.userId,
            socketId: socket.id,
            status: 'ONLINE'
          }
        });
      } catch (error) {
        console.error('Error creating session:', error);
      }
    });

    socket.on('userSearching', async (data: { userId: string, preference: string, userGender: string }) => {
      console.log(`User ${socket.id} is searching with preference: ${data.preference}`);
      
      try {
        await prisma.session.update({
          where: { socketId: socket.id },
          data: { status: 'SEARCHING' }
        });
        
        await addToQueue(data.userId, socket.id, data.preference, data.userGender, io);
      } catch (error) {
        console.error('Error in userSearching:', error);
      }
    });

    // WebRTC Signaling
    socket.on('offer', (data: { roomId: string, offer: any }) => {
      socket.to(data.roomId).emit('offer', { sender: socket.id, offer: data.offer });
    });

    socket.on('answer', (data: { roomId: string, answer: any }) => {
      socket.to(data.roomId).emit('answer', { sender: socket.id, answer: data.answer });
    });

    socket.on('ice-candidate', (data: { roomId: string, candidate: any }) => {
      socket.to(data.roomId).emit('ice-candidate', { sender: socket.id, candidate: data.candidate });
    });

    socket.on('skip', async () => {
      // Logic to leave current room and re-enter queue
      const rooms = Array.from(socket.rooms);
      for (const room of rooms) {
        if (room !== socket.id) {
          socket.leave(room);
          socket.to(room).emit('peer-skipped');
        }
      }
      // Depending on client implementation, they may emit 'userSearching' again immediately
    });

    socket.on('disconnect', async () => {
      console.log(`User disconnected: ${socket.id}`);
      await removeFromQueue(socket.id);
      
      try {
        await prisma.session.update({
          where: { socketId: socket.id },
          data: { 
            status: 'OFFLINE',
            endedAt: new Date()
          }
        });
      } catch (error) {
        // Ignored
      }
    });
  });
};
