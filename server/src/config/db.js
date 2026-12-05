import mongoose from 'mongoose'

const connectDB = async () => {
    const MONGODB_URI = process.env.MONGODB_URI;
    try {
        if (!MONGODB_URI) {
            throw new Error('MONGODB_URI is not defined!')
        }
        await mongoose.connect(MONGODB_URI);
        console.log('Database connected successfully!');
    }
    catch (err) {
        console.err('Database configuration failed!', err);
        process.exit(1);
    }
}

export default connectDB;