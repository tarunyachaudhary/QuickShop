import express from 'express';
import productRouter from './modules/products/product.routes.js'
import errorHandler from './middlewares/error.middleware.js';
import cors from 'cors';
import helmet from 'helmet';
import limiter from './middlewares/rateLimit.middleware.js';
import { env } from './config/env.js';
import morgan from 'morgan';
import logger from './utils/logger.js';
import userRouter from './modules/users/user.routes.js'

// server instance
const app = express();

// helmet middleware
app.use(helmet());

// HTTP request logging
app.use(morgan((tokens, req, res) => {
    const status = Number(tokens.status(req, res));

    const level =
        status >= 500 ? 'error' :
            status >= 400 ? 'warn' :
                'info';

    const message = {
        method: tokens.method(req, res),
        url: tokens.url(req, res),
        status,
        responseTime: tokens['response-time'](req, res)
    };

    logger.log(level, 'HTTP request', message);

    return null;
}));


// cors
const allowedOrigins = (env.CLIENT_URL ?? '')
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
            
        }
        else {
            callback(new Error('not allowed by cors!'))
        }
    },
    credentials: true
}));

// json parser middlewares
app.use(express.json());

// rate limiter middleware
app.use(limiter);

/** Routes */
// products Router
app.use('/api/v1/products', productRouter);

// user Router
app.use('/api/v1/users', userRouter);

// error handler middleware
app.use(errorHandler);

export default app;
