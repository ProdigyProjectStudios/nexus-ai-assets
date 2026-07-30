import mongoose from 'mongoose';

let memoryServer: any = null;

async function startInMemoryMongo(): Promise<string> {
  const { MongoMemoryServer } = await import('mongodb-memory-server');
  memoryServer = await MongoMemoryServer.create();
  return memoryServer.getUri();
}

export const connectDB = async () => {
  const configuredUri = process.env.MONGODB_URI;

  if (configuredUri) {
    try {
      const conn = await mongoose.connect(configuredUri, {
        serverSelectionTimeoutMS: 5000,
      });
      console.log(`MongoDB connected: ${conn.connection.host}`);
      await seedDemoUsers();
      return;
    } catch (error: any) {
      console.warn(
        `MongoDB connection failed (${error?.message || error}). Falling back to in-memory MongoDB.`
      );
    }
  } else {
    console.warn('MONGODB_URI not set. Starting in-memory MongoDB for development.');
  }

  try {
    const uri = await startInMemoryMongo();
    const conn = await mongoose.connect(uri);
    console.log(`In-memory MongoDB connected: ${conn.connection.host}`);
    await seedDemoUsers();
  } catch (error) {
    console.error('Failed to start in-memory MongoDB:', error);
    process.exit(1);
  }
};

async function seedDemoUsers() {
  try {
    const { User } = await import('../models/User');

    const adminExists = await User.findOne({ email: 'admin@nexus.ai' });
    if (!adminExists) {
      await User.create({
        email: 'admin@nexus.ai',
        password: 'admin123',
        name: 'Admin',
        role: 'admin',
        status: 'approved',
      });
      console.log('Seeded demo admin: admin@nexus.ai / admin123');
    }

    const clientExists = await User.findOne({ email: 'demo@nexus.ai' });
    if (!clientExists) {
      await User.create({
        email: 'demo@nexus.ai',
        password: 'demo123',
        name: 'Demo Client',
        role: 'client',
        status: 'approved',
      });
      console.log('Seeded demo client: demo@nexus.ai / demo123');
    }
  } catch (err) {
    console.warn('Could not seed demo users:', err);
  }
}
