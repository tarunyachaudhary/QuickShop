class AppError extends Error{
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;

        this.status = `${statusCode}`.startsWith('4') ? 'faile' : 'error';

        Error.captureStackTrace(this, this.constructor);
    }
}

export default AppError;