
const requiredEnv = [
    'MONGODB_URI',
    'CLIENT_URL'
];

for (const key of requiredEnv) {
    if (!process.env[key]) {
        throw new Error(`${key} is missing in Environment variables`);
    }
}

export const env = {
    PORT: process.env.PORT || 3000,
    MONGODB_URI: process.env.MONGODB_URI,
    CLIENT_URL: process.env.CLIENT_URL
};