
const errorHandler = (err, req, res, next) => {

    let statusCode = err.statusCode || 500;
    let message = err.name || 'internal server error!'

    if (err.name === 'ValidationError') {
        statusCode = 400
    }

    if (err.code === 11000) {
        statusCode = 409,
            message = 'Duplicate value already exists!'
    }
    if (err.name === 'CastError') {
        statusCode = 400,
            message = "Invalid value provided!"
    }

    if (statusCode >= 500) {
        console.error(err);
        message = 'Internal server error!';
    }
    return res.status(statusCode).json({
        success: false,
        message
    });
};

export default errorHandler;