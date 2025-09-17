import express from 'express';
import sites from '../db/sites';
import log from '../logger';
const homeRouter = express.Router();
const logger = log.getLogger();

homeRouter.get('/', (req, res) => {
  sites.getAllSites()
  .then((siteList) => {
    if (req.headers["hx-request"] === 'true') {
      res.render('home', {sites: siteList});
    } else {
      res.render('head', {content: 'home', sites: siteList});
    }
  })
  .catch((err) => {
    logger.error('Error fetching sites:', err);
    res.status(500).send(err);
  });
});

homeRouter.get('/icon/:id', (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
        logger.debug(`Bad ID entered: ${req.params.id}`);
        return res.status(400).send("ID must be a number.");
    }
    sites.getIcon(id)
    .then((icon) => {
        if (icon == undefined) {
            return res.status(404).send();
        }
        res.writeHead(200, { 'Content-Type': icon.icontype });
        res.end(icon.icon);
    })
    .catch((err) => {
        logger.error(`Error fetching icon for id: ${id}: ${err.message}`);
        res.status(500).send(err.message);
    });
});

export default homeRouter;