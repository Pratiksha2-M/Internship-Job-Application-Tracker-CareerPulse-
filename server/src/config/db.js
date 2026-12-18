import mongoose from 'mongoose';

let memoryServer = null;

/**
 * Connects to MongoDB using MONGO_URI, or falls back to an in-memory
 * MongoDB instance when USE_IN_MEMORY_DB=true in local development.
 */
export async function connectDB() {
  const useMemory = process.env.USE_IN_MEMORY_DB === 'true';
  let uri = process.env.MONGO_URI;

  if (useMemory || !uri) {
    if (!uri && process.env.NODE_ENV === 'production') {
      throw new Error('MONGO_URI environment variable is required in production.');
    }
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
    console.log('Connected using in-memory MongoDB instance (development mode).');
  }

  const conn = await mongoose.connect(uri);
  return conn;
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
