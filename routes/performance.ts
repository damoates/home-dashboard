import express from 'express';
import prom from '../db/prometheus';
import log from '../logger';
const performanceRouter = express.Router();
const logger = log.getLogger();

performanceRouter.get('/', (req, res) => {
    const servers = prom.getServerList().then((servers) => {
        if (req.headers["hx-request"] === 'true'){
            res.render('performance', {servers: servers});
        } else {
            res.render('head', {content: 'performance', servers: servers});
        }
    }).catch((err) => {
        logger.error('Error fetching servers:', err);
        res.status(500).send(err);
    });
});

performanceRouter.get('/stats/:server', (req, res) => {
    prom.getServerStats(req.params.server)
    .then((stats) => {
        res.render('stats', {stats: stats});
    })
    .catch((err) => {
        logger.error('Error fetching server stats:', err);
        res.status(500).send(err);
    });
});


export default performanceRouter;