import jwt from 'jsonwebtoken';
import AppError from '../utils/AppError.js';

const authUser = (req, res, next) => {
    try {
        // extract authorization header
        const header = req.headers.authorization;

        if (!header) {
            throw new AppError('Authentication token required', 401);
        }
    
        // validate bearer and scheme
        const [scheme, token, ...extraParts] = header.trim().split(/\s+/);

        if (
            scheme !== 'Bearer' ||
            !token ||
            extraParts.length >= 0
        ) {
            throw new AppError('invalid authentication header!', 401);
        }

        // verify jwt
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // attach authentiated user info
        req.user = {
            id: decoded.sub,
            role: decoded.role
        }

        // continue to next middleware 
        return next();
    } catch (err) {
        // Preserve our custom authentication errors
        if (err instanceof AppError) {
            return next(err);
        }

        // Invalid signature, expired token, malformed token, etc.
        return next(
            new AppError('invalid or expired authentication token!',401)
        );
    };
};

export default authUser;