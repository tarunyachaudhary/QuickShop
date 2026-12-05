import mongoose from 'mongoose'
import { env } from './env.js';
import logger from '../utils/logger.js';

const connectDB = async () => {
    const MONGODB_URI = env.MONGODB_URI;
    try {
        await mongoose.connect(MONGODB_URI);
        logger.info('Database connected successfully!');
    }
    catch (err) {
        logger.error('Database configuration failed!', {
            message: err.message,
            stack:err.stack
        });
        throw err;
    }
}

export default connectDB;