
import jwt from 'jsonwebtoken';
import AppError from '../utils/AppError.js';

const authUser = (req, res, next) => {
    try {
        // Extract authorization header
        const header = req.headers.authorization;

        if (!header) {
            throw new AppError('Authentication token required', 401);
        }

        // Validate bearer scheme and token structure
        const [scheme, token, ...extraParts] = header.trim().split(/\s+/);

        if (
            scheme !== 'Bearer' ||
            !token ||
            extraParts.length > 0
        ) {
            throw new AppError('Invalid authentication header!', 401);
        }

        // Verify JWT
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Attach authenticated user information
        req.user = {
            id: decoded.sub,
            role: decoded.role
        };

        return next();

    } catch (err) {
        if (err instanceof AppError) {
            return next(err);
        }

        return next(
            new AppError('Invalid or expired authentication token!', 401)
        );
    }
};

export default authUser;
