import express from 'express';
import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import log from '../logger';

import admindb from '../db/admins';


const adminsRouter = express.Router();
const logger = log.getLogger();

adminsRouter.get('/', (req, res, next) => {
    admindb.getAllAdmins()
    .then((admins) => {
        res.render('admin-list', {admins: admins});
    })
    .catch((err) => {
        logger.error('Error fetching admins:', err);
        res.status(500).send(err);
    });
});

adminsRouter.get('/:id', (req, res, next) => {
    if (req.params.id == 'x') {
        res.status(200).send()
    } else {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            logger.debug(`Bad ID entered: ${req.params.id}`);
            return res.status(400).send("ID must either be x for a new admin or a number.");
        };
        admindb.getAdminById(id)
        .then((admin) => {
            res.render('admin-view', {admin: admin});
        })
        .catch((err) => {
            logger.error(`Error fetching admin id: ${id}: ${err.message}`);
            res.status(500).send(err);
        });
    }
});

adminsRouter.get('/:id/edit', (req, res, next) => {
    if (req.params.id == 'x') {
        res.render('admin-form', {admin: {}});
    } else {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            logger.debug(`Bad ID entered: ${req.params.id}`);
            return res.status(400).send("ID must either be x for a new admin or a number.");
        };
        admindb.getAdminById(id)
        .then((admin) => {
            res.render('admin-form', {admin: admin});
        })
        .catch((err) => {
            logger.error(`Error fetching admin id: ${id}: ${err.message}`);
            res.status(500).send(err);
        });
    }
});

adminsRouter.post('/', (req, res, next) => {
    if (req.body.id == null) {
        logger.debug('Entry missing an id.');
        return res.status(400).send("Admin creation/update requires an id.");
    } else if (req.body.id == 'x')  {
        if ((req.body.name == null) ||
            (req.body.password == null)) {
                logger.debug(`Entry missing either a name or a password.`);
                return res.status(400).send("Admin creation requires both a name and a password.");
            } else {
                const a = {
                    name: req.body.name,
                    pwhash: bcrypt.hash(req.body.password, 10)
                }
                admindb.insertNewAdmin(req.body)
                .then((id) => {
                    res.status(201).send({id: id});
                })
                .catch((err) => {
                    logger.error('Error creating admin:', err);
                    res.status(500).send(err);
                });
            }
    } else {
        const id = parseInt(req.body.id);
        if (isNaN(id)) {
            logger.debug(`Bad ID entered: ${req.body.id}`);
            return res.status(400).send("Admin update requires an id.");
        };
        const a = {
            id: id,
            name: req.body.name,
            pwhash: bcrypt.hash(req.body.password, 10)
        }
        admindb.updateAdmin(req.body)
        .then((result) => {
            return res.status(200).send();
        })
        .catch((err) => {
            logger.error('Error updating admin:', err);
            res.status(500).send(err);
        });
    }
});

adminsRouter.delete('/:id', (req, res, next) => {
    if (req.params.id == 'x') {
        res.status(200).send()
    } else {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            logger.debug(`Bad ID entered: ${req.params.id}`);
            return res.status(400).send("ID must either be x for a new admin or a number.");
        };
        admindb.deleteAdmin(id)
        .then((result) => {
            return res.status(200).send();
        })
        .catch((err) => {
            logger.error('Error deleting admin:', err);
            res.status(500).send(err);
        });
    }
})

export default adminsRouter;