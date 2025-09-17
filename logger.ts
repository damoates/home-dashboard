import winston from 'winston';
import { Request, Response } from "express";
import 'winston-daily-rotate-file';

let logger: winston.Logger

const initializeLogger = () => {
    if (logger) {
        return
    }

    const level = process.env.ENVIRONMENT === 'PROD' ? 'info' : 'debug';
    const format = process.env.ENVIRONMENT === 'PROD' ? winston.format.simple() : winston.format.cli()
    let transport: any = new winston.transports.Console();
    if (process.env.LOGGING_API &&
        (process.env.ENVIRONMENT == 'PROD')) {
            transport = new winston.transports.DailyRotateFile({
                filename: '../logs/%DATE%.log',
                datePattern: 'YYYY-MM-DD',
                maxFiles: '7d'
            });
        };

    //Silence logging during tests.
    if (process.env.NODE_ENV === 'test') {
        transport.silent = true;
    }

    logger = winston.createLogger({
        level: level,
        format: format,
        transports: [transport],
    });
}

const logUnhandledError = (err: Error, req: Request, res: Response, next: any) => {
    const method = req.method;
    const url = req.url;
    const status = res.statusCode;

    const logger = getLogger();
    logger.error({message: `${method} ${url} - ${status} - ${err.message}`});
    next();
}

const getLogger = () => {
    initializeLogger();
    return logger;
}

export default { getLogger, logUnhandledError }