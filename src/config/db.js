import mongoose from 'mongoose';
import PendingRegistration from '../models/pendingRegistration.js';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(
      process.env.MONGODB_URI || 'mongodb://localhost:27017/c-mopol',
      {
        dbName: process.env.DB_NAME || 'c-mopol',
      },
    );
    console.log(`✅ MongoDB connected: ${conn.connection.host} (DB: ${conn.connection.name})`);

    // Ensure TTL index and purge any expired unverified registrations
    PendingRegistration.createIndexes().catch((err) =>
      console.warn('⚠️ PendingRegistration index sync warning:', err.message)
    );
    PendingRegistration.purgeExpired().catch((err) =>
      console.warn('⚠️ PendingRegistration initial purge warning:', err.message)
    );
  } catch (error) {
    console.error(`❌ MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
