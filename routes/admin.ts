import express from 'express';
import { Request, Response } from 'express';
import log from '../logger';
import categoryRouter from './admin-categories';
import sitesRouter from './admin-sites';
import adminsRouter from './admin-admins';

const adminRouter = express.Router();
const logger = log.getLogger();

const secured = (req: Request, res: Response, next: any) => {
    if (req.user) {
        next();
    } else {
        res.redirect(process.env.APP_PREFIX + 'login');
    }
}

adminRouter.get('/', secured, (req, res, next) => {
    if (req.headers["hx-request"] === 'true') {
        res.render('admin', {user: req.user});
    } else {
        res.render('head', {content: 'admin', user: req.user});
    }
});

adminRouter.use('/categories', secured, categoryRouter);
adminRouter.use('/sites', secured, sitesRouter);
adminRouter.use('/admins', secured, adminsRouter);

export default adminRouter;