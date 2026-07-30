import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { Project } from '../models/Project';
import { Message } from '../models/Message';
import { User } from '../models/User';
import { sendNewChatMessageEmail } from '../services/resend';

interface SocketUser {
  id: string;
  role: 'admin' | 'client';
}

interface AuthenticatedSocket extends Socket {
  user?: SocketUser;
}

let io: Server | null = null;

export function initializeSocket(httpServer: HttpServer): Server {
  io = new Server(httpServer, {
    cors: {
      origin: '*',
    },
  });

  io.use(async (socket: AuthenticatedSocket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.query?.token;

      if (!token) {
        socket.emit('error', 'Unauthorized');
        socket.disconnect();
        return next(new Error('Unauthorized: No token provided'));
      }

      const jwtSecret = process.env.JWT_SECRET;
      if (!jwtSecret) {
        socket.emit('error', 'Server configuration error');
        socket.disconnect();
        return next(new Error('Server configuration error'));
      }

      const decoded = jwt.verify(token as string, jwtSecret) as { id: string; role: string };
      
      socket.user = {
        id: decoded.id,
        role: decoded.role as 'admin' | 'client',
      };

      next();
    } catch (error) {
      socket.emit('error', 'Unauthorized');
      socket.disconnect();
      return next(new Error('Unauthorized: Invalid token'));
    }
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    console.log('Client connected:', socket.id, 'User:', socket.user?.id);

    socket.on('joinProject', async (data: { projectId: string }) => {
      try {
        const { projectId } = data;

        if (!projectId || !mongoose.Types.ObjectId.isValid(projectId)) {
          socket.emit('error', { message: 'Invalid project ID' });
          return;
        }

        const project = await Project.findById(projectId);
        if (!project) {
          socket.emit('error', { message: 'Project not found' });
          return;
        }

        if (socket.user?.role === 'client' && project.clientId.toString() !== socket.user.id) {
          socket.emit('error', { message: 'Access denied to this project' });
          return;
        }

        const roomName = `room-${projectId}`;
        socket.join(roomName);
        socket.emit('joinedProject', { projectId, room: roomName });
        console.log(`User ${socket.user?.id} joined ${roomName}`);
      } catch (error) {
        console.error('Error joining project:', error);
        socket.emit('error', { message: 'Failed to join project' });
      }
    });

    socket.on('chat:message', async (payload: {
      projectId: string;
      type: 'text' | 'audio' | 'video';
      text?: string;
      fileUrl?: string;
    }) => {
      try {
        const { projectId, type, text, fileUrl } = payload;

        if (!socket.user) {
          socket.emit('error', { message: 'Unauthorized' });
          return;
        }

        if (!projectId || !mongoose.Types.ObjectId.isValid(projectId)) {
          socket.emit('error', { message: 'Invalid project ID' });
          return;
        }

        if (!type || !['text', 'audio', 'video'].includes(type)) {
          socket.emit('error', { message: 'Invalid message type' });
          return;
        }

        if (type === 'text' && !text) {
          socket.emit('error', { message: 'Text is required for text messages' });
          return;
        }

        if ((type === 'audio' || type === 'video') && !fileUrl) {
          socket.emit('error', { message: 'File URL is required for audio/video messages' });
          return;
        }

        const project = await Project.findById(projectId);
        if (!project) {
          socket.emit('error', { message: 'Project not found' });
          return;
        }

        if (socket.user.role === 'client' && project.clientId.toString() !== socket.user.id) {
          socket.emit('error', { message: 'Access denied to this project' });
          return;
        }

        const message = await Message.create({
          projectId,
          fromUserId: socket.user.id,
          type,
          text: type === 'text' ? text : undefined,
          fileUrl: type !== 'text' ? fileUrl : undefined,
          createdAt: new Date(),
        });

        const roomName = `room-${projectId}`;
        io?.to(roomName).emit('chat:message', {
          id: message._id,
          projectId: message.projectId,
          fromUserId: message.fromUserId,
          type: message.type,
          text: message.text,
          fileUrl: message.fileUrl,
          createdAt: message.createdAt,
        });

        if (socket.user.role === 'client') {
          const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
          sendNewChatMessageEmail(
            { email: adminEmail },
            { name: project.name },
            'client'
          ).catch(console.error);
        } else {
          const client = await User.findById(project.clientId);
          if (client) {
            sendNewChatMessageEmail(
              { email: client.email },
              { name: project.name },
              'admin'
            ).catch(console.error);
          }
        }

      } catch (error) {
        console.error('Error sending message:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });

  return io;
}

export function getIO(): Server | null {
  return io;
}
