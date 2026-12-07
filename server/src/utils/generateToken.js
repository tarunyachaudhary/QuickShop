import jwt from 'jsonwebtoken'

export const generateToken =(user) => {
    
    const payload = {
        sub: user._id.toString(),
        role: user.role
    }

    const token = jwt.sign(
        payload,
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || '15m'
        }
    );

    return token;
}