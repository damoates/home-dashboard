import express from 'express';
import { Request, Response } from 'express';
import log from '../logger';
const multer  = require('multer')
const mem = multer.memoryStorage();
const upload = multer({ storage: mem })

import sites from '../db/sites';

const sitesRouter = express.Router();
const logger = log.getLogger();

sitesRouter.get('/', (req, res, next) => {
    sites.getAllSites()
    .then((sites) => {
        res.render('site-list', {sites: sites});
    })
    .catch((err) => {
        logger.error('Error fetching sites:', err.message);
        res.status(500).send(err.message);
    });
});

sitesRouter.get('/:id', (req, res, next) => {
    if (req.params.id == 'x') {
        res.status(200).send()
    } else {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            logger.debug(`Bad ID entered: ${req.params.id}`);
            return res.status(400).send("ID must either be x for a new site or a number.");
        }
        sites.getSite(id)
        .then((site) => {
            res.render('site-view', {site: site});
        })
        .catch((err) => {
            logger.error(`Error fetching site id: ${id}: ${err.message}`);
            res.status(500).send(err.message);
        });
    }
});

sitesRouter.get('/:id/edit', async (req, res, next) => {
    const categories = await sites.getAllCategories()
    if (req.params.id == 'x') {
        res.render('site-form', {site: {}, categories: categories});
    } else {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            logger.debug(`Bad ID entered: ${req.params.id}`);
            return res.status(400).send("ID must either be x for a new site or a number.");
        };
        sites.getSite(id)
        .then((site) => {
            res.render('site-form', {site: site, categories: categories});
        })
        .catch((err) => {
            logger.error(`Error fetching site editor for id: ${id}: ${err.message}`);
            res.status(500).send(err.message);
        });
    }
});

sitesRouter.post('/', async (req, res, next) => {
    if ((req.body.id == null) ||
        (req.body.name == null) ||
        (req.body.categoryid == null)) {
            logger.debug(`Entry missing either an ID, name or a categoryid.`);
            res.status(400).send("Must include an ID, name and categoryid.");
    } else if (req.body.id == 'x' ) {
        const cid = parseInt(req.body.categoryid);
        if (isNaN(cid)) {
            logger.debug(`Category ID ${cid} is not valid.`);
            return res.status(400).send("Category ID must be a number.");
        }
        const cat = await sites.getCategory(cid);
        sites.insertSite({id: req.body.id, name: req.body.name, categoryId: req.body.categoryid, url: req.body.url, feedUrl: req.body.feedurl})
        .then((id) => {
            res.render('site-view', {site: {id: id, name: req.body.name, categoryname: cat?.name, url: req.body.url, feedurl: req.body.feedurl}});
        })
        .catch((err) => {
            logger.error('Error inserting site:', err);
            res.status(500).send(err.message);
        });
    } else {
        const id = parseInt(req.body.id);
        if (isNaN(id)) {
            logger.debug(`Bad ID entered: ${req.body.id}`);
            return res.status(400).send("ID must either be x for a new site or a number.");
        };
        const cid = parseInt(req.body.categoryid);
        if (isNaN(cid)) {
            logger.debug(`Category ID ${cid} is not valid.`);
            return res.status(400).send("Category ID must be a number.");
        }
        const cat = await sites.getCategory(cid);
        sites.updateSite({id: req.body.id, name: req.body.name, categoryId: req.body.categoryid, url: req.body.url, feedUrl: req.body.feedurl})
        .then((result) => {
            res.render('site-view', {site: {id: req.body.id, name: req.body.name, categoryname: cat?.name, url: req.body.url, feedurl: req.body.feedurl}});
        })
        .catch((err) => {
            logger.error(`Error updating site: ${req.body.id}: ${err.message}`);
            res.status(500).send(err.message);
        });
    }
});

sitesRouter.delete('/:id', (req, res, next) => {
    if (req.params.id == 'x') {
        res.status(200).send()
    } else {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            logger.debug(`Bad ID entered: ${req.params.id}`);
            return res.status(400).send("ID must either be x for a new category or a number.");
        }
        sites.deleteSite(id)
        .then((result) => {
            return res.status(200).send();
        })
        .catch((err) => {
            logger.error(`Error deleting category id: ${id}: ${err.message}`);
            res.status(500).send(err.message);
        });
    }
});

sitesRouter.get('/:id/icon', (req, res, next) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
        logger.debug(`Bad ID entered: ${req.params.id}`);
        return res.status(400).send("ID must be a number.");
    }
    res.render('icon-form', {site: id});
});

sitesRouter.post('/:id/icon', upload.single('icon'), (req, res, next) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
        logger.debug(`Bad ID entered: ${req.params.id}`);
        return res.status(400).send("ID must be a number.");
    }
    if (req.file == undefined) {
        logger.debug(`No file uploaded.`);
        return res.status(400).send("No file uploaded.");
    }
    const icon = req.file.buffer;
    const type = req.body.icontype;
    sites.setIcon(id, icon, type)
    .then((result) => {
        res.status(200).send();
    })
    .catch((err) => {
        logger.error(`Error setting icon for id: ${id}: ${err.message}`);
        res.status(500).send(err.message);
    });
});

export default sitesRouter;