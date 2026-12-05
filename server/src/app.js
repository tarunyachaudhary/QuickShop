import express from 'express';
import productRouter from './modules/products/product.routes.js'
import errorHandler from './middlewares/error.middleware.js';

const app = express();

// middlewares
app.use(express.json());

// register product routes
app.use('/api/v1/products', productRouter);

// error handler middleware
app.use(errorHandler);

export default app;
