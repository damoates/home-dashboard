import app from './app';
import log from './logger';
const PORT = Number(process.env.PORT) || 3000;

const logger = log.getLogger();

app.listen(PORT, '127.0.0.1', () => {
    logger.info(`Server is running on port ${PORT}`)
}).on('error', (err: any) => {
    logger.error('Error starting server:', err)
});