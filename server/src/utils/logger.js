import winston from 'winston';

const logger = winston.createLogger({
    level: 'info',

    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json()
    ),

    transports: [
        // display logs in terminal
        new winston.transports.Console(),
    
        // stores all logs
        new winston.transports.File({
            filename: 'logs/combined.log'
        }),

        // stores error only
        new winston.transports.File({
            filename: 'logs/error.log',
            label:'error'
        })
    ]
});

export default logger;