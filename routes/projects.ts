import express from "express";
import gitlab from '../db/gitlab';
import log from '../logger';
const projectRouter = express.Router();
const logger = log.getLogger();

projectRouter.get('/', (req, res) => {
    gitlab.getGitlabStatus()
    .then((status) => {
        if (req.headers["hx-request"] === 'true'){
            res.render('projects', {status: status});
        } else {
            res.render('head', {content: 'projects', status: status});
        }
    })
    .catch((err) => {
        logger.error('Error fetching gitlab status:', err);
        res.status(500).send(err);
    });
});

export default projectRouter;