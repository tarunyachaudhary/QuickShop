import express from 'express';

//middleware imports
import { validate } from '../../middlewares/validate.middleware.js';

// schemas import
import {
    userRegisterSchema,
    userLoginSchema
} from './user.schema.js';

// controllers import
import {
    registerUser,
    loginUser
} from "./user.controller.js";

const router = express.Router();

// Registration Route
router.post(
    '/register',
    validate(userRegisterSchema),
    registerUser
);

// login Route
router.post(
    '/login',
    validate(userLoginSchema),
    loginUser
);


export default router;
