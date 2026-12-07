import User from "./user.model.js";
import bcrypt from 'bcrypt'
import { generateToken } from "../../utils/generateToken.js";
import AppError from "../../utils/AppError.js";

// Register user service
export const registerUserService = async (userData) => {
    // hash the user password
    const hashedPassword = await bcrypt.hash(userData.password, 12);

    // create new user
    const user = await User.create({
        name: userData.name,
        email: userData.email,
        password: hashedPassword
    });

    return {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt
    }
};

// Login user Service
export const loginUserService = async (loginData) => {
    
    const { email, password } = loginData;

    const user = await User.findOne({
        email
    }).select('+password');

    if (!user) {
        throw new AppError('Invalid email or password',401);
    }

    // compare the entered password with stored hashed password
    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
        throw new AppError('Invalid email or password',401);
    }

    // generate JWT 
    const token = generateToken(user);

    return {
        user: {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: user.role
        },
        token
    };
};

