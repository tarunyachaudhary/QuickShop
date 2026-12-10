import User from "../modules/users/user.model.js";
import AppError from "../utils/AppError.js";

const restrictTo = (...roles) => {
    
    return (req, res, next) => {
        
        if (!req.user) {
             return next (new AppError('Authentication required!', 401));
        }

        // get authenticated user's role
        const role = req.user.role;

        // Check whether the user's role is permitted
        if (!roles.includes(role)) {
            return next(new AppError('user not authorized!', 403));
        }

        next()
    }
}

export default restrictTo;
