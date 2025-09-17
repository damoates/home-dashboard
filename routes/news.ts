import express from 'express';
import articles from '../db/articles';
import log from '../logger';
const newsRouter = express.Router();
const logger = log.getLogger();

newsRouter.get('/', (req, res) => {
  articles.getAllArticles()
  .then((articleList) => {
  if (req.headers["hx-request"] === 'true')
    {
      res.render('news', {articles: articleList});
    }
    else {
      res.render('head', {content: 'news', articles: articleList});
    }
  })
  .catch((err) => {
    logger.error('Error fetching articles:', err);
    res.status(500).send(err);
  });
});


export default newsRouter;