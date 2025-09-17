import express from 'express';
import { Request, Response } from 'express';
import log from '../logger';

import sites from '../db/sites';

const categoryRouter = express.Router();
const logger = log.getLogger();

categoryRouter.get('/', (req, res, next) => {
    sites.getAllCategories()
    .then((categories) => {
        res.render('category-list', {categories: categories});
    })
    .catch((err) => {
        logger.error('Error fetching categories:', err);
        res.status(500).send(err);
    });
});

categoryRouter.get('/:id', (req, res, next) => {
    if (req.params.id == 'x') {
        res.status(200).send()
    } else {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            logger.debug(`Bad ID entered: ${req.params.id}`);
            return res.status(400).send("ID must either be x for a new category or a number.");
        }
        sites.getCategory(id)
        .then((category) => {
            res.render('category-view', {category: category});
        })
        .catch((err) => {
            logger.error(`Error fetching category id: ${id}: ${err.message}`);
            res.status(500).send(err);
        });
    }
});

categoryRouter.get('/:id/edit', (req, res, next) => {
    if (req.params.id == 'x') {
        res.render('category-form', {category: {}});
    } else {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            logger.debug(`Bad ID entered: ${req.params.id}`);
            return res.status(400).send("ID must either be x for a new category or a number.");
        };
        sites.getCategory(id)
        .then((category) => {
            res.render('category-form', {category: category});
        })
        .catch((err) => {
            logger.error(`Error fetching category editor for id: ${id}: ${err.message}`);
            res.status(500).send(err);
        });
    }
});

categoryRouter.post('/', (req, res, next) => {
    if ((req.body.id == null) ||
        (req.body.name == null)) {
            logger.debug(`Entry missing either an ID or a name.`);
            res.status(400).send("Must include both an ID and a name.");
    } else if (req.body.id == 'x' ) {
            sites.insertCategory({id: req.body.id, name: req.body.name})
            .then((result => {
                res.render('category-view', {category: {id: result, name: req.body.name}});
            })).catch((err) => {
                logger.error(`Error inserting new category: ${req.body.name}: ${err.message}`);
                res.status(500).send(err);
            });
    } else {
        const id = parseInt(req.body.id);
        if (isNaN(id)) {
            logger.debug(`Bad ID entered: ${req.body.id}`);
            return res.status(400).send("ID must either be x for a new category or a number.");
        };
        sites.updateCategory({id: id, name: req.body.name})
        .then((result) => {
            res.render('category-view', {category: {id: req.body.id, name: req.body.name}});
        }).catch((err) => {
            logger.error(`Error updating category: ${req.body.id}: ${err.message}`);
            res.status(500).send(err);
        });
    }
});

categoryRouter.delete('/:id', (req, res, next) => {
    if (req.params.id == 'x') {
        res.status(200).send()
    } else {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            logger.debug(`Bad ID entered: ${req.params.id}`);
            return res.status(400).send("ID must either be x for a new category or a number.");
        }
        sites.deleteCategory(id)
        .then((result) => {
            return res.status(200).send();
        })
        .catch((err) => {
            logger.error(`Error deleting category id: ${id}: ${err.message}`);
            res.status(500).send(err.message);
        });
    }
});


export default categoryRouter;