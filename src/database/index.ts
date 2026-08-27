import mongoose from 'mongoose';

export async function setupMongo(): Promise<void> {
  try {
    if (mongoose.connection.readyState === 1) {
      return;
    }

    console.log('🎲Connection to database...');
    await mongoose.connect('mongodb://localhost:27017/elitetracker', {
      serverSelectionTimeoutMS: 3000,
    });
    console.log('✅ Database connected');
  } catch {
    throw new Error('❌Database not connected');
  }
}
