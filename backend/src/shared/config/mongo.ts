import mongoose from 'mongoose';
import 'dotenv/config';

const MONGO_URI = process.env.MONGO_URI!;

export async function connectMongo(): Promise<void> {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('[mongo] Connected ✓');
    } catch (err) {
        console.error('[mongo] Connection failed:', err);
        process.exit(1);
    }
}