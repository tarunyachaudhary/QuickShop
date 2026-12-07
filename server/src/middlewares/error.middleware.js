import logger from "../utils/logger.js";

const errorHandler = (err, req, res, next) => {

    let statusCode = err.statusCode || 500;
    let message = err.message || 'internal server error!'

    // Mongoose validation error
    if (err.name === 'ValidationError') {
        statusCode = 400
    }
    // MongoDB duplicate key error
    if (err.code === 11000) {
        statusCode = 409;
        message = 'Duplicate value already exists!'
    }
    // Mongoose invalid ObjectId / Cast error
    if (err.name === 'CastError') {
        statusCode = 400;
        message = "Invalid value provided!"
    }
    // Hide internal server errors from clients
    if (statusCode >= 500) {
        // logger.error(err);
        logger.error('Application Error:', {
            name: err.name,
            message: err.message,
            stack: err.stack
        });
        message = 'Internal server error!';
    }
    return res.status(statusCode).json({
        success: false,
        message
    });
};

export default errorHandler;