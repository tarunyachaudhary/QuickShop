import 'dotenv/config';
import { env } from './config/env.js';

import app from './app.js';
import connectDB from './config/db.js';
import logger from './utils/logger.js'

const PORT = env.PORT;

const startServer = async () => {
    try {
        await connectDB();

        const server = app.listen(PORT, () => {
            logger.info(`Server running on port ${PORT}`);
        });

        server.on('error', (error) => {
            logger.error('Server error:', {
                message: error.message,
                stack:error.stack
            });
        });

    } catch (error) {
        logger.error('Startup failed:', {
            message: error.message,
            stack:error.stack
        });
        process.exit(1);
    }
};

startServer();
