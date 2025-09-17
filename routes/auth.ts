import express from 'express';
import passport from 'passport';
const authRouter = express.Router();

authRouter.get('/', (req, res) => {
  if (req.headers["hx-request"] === 'true') {
      res.render('login', {});
    } else {
      res.render('head', {content: 'login'});
    }
});

authRouter.post('/', passport.authenticate('local', {
    successRedirect: process.env.APP_PREFIX + 'admin',
    failureRedirect: process.env.APP_PREFIX + 'login',
}));

export default authRouter;