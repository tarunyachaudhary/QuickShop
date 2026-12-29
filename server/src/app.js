import express from 'express';
import errorHandler from './middlewares/error.middleware.js';
import cors from 'cors';
import helmet from 'helmet';
import limiter from './middlewares/authRateLimit.middleware.js';
import morgan from 'morgan';
import logger from './utils/logger.js';

import productRouter from './modules/products/product.routes.js'
import userRouter from './modules/users/user.routes.js';
import orderRouter from './modules/orders/order.route.js';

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
const corsOptions = {
    origin: process.env.CLIENT_URL,
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    // credentials: true
};

app.use(cors(corsOptions));

// json parser middlewares
app.use(express.json());

// rate limiter middleware
app.use(limiter);

app.get('/health', (req, res) => {
    res.status(200).json({
        message: 'All good!'
    });
})

/** Routes */
// products Router
app.use('/api/v1/products', productRouter);

// user Router
app.use('/api/v1/users', userRouter);

// Orders Routes
app.use('/api/v1/orders', orderRouter);

// error handler middleware
app.use(errorHandler);

export default app;
