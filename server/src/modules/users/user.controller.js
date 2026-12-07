import { sendResponse } from "../../utils/response.js";

import {
    registerUserService,
    loginUserService
} from "./user.service.js";


// Register user 
export const registerUser = async (req, res, next) => {
    try {
        // register user using the service to register
        const user = await registerUserService(req.body);

        return sendResponse(
            res,
            201,
            true,
            'user created successfully!',
            user
        );
    }
    catch (err) {
        return next(err);
    }
}

// login user
export const loginUser = async (req, res, next) => {
    try {
        const result = await loginUserService(req.body);

        return sendResponse(
            res,
            200,
            true,
            'Login successful!',
            result
        );
    }
    catch (err) {
        return next(err);
    }

};