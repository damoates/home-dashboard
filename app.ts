import express, { Request, Response } from "express";
import path from 'path';
import helmet from 'helmet';
import passport from 'passport';
const LocalStrategy = require('passport-local');
import bcrypt from 'bcrypt';
import session from 'express-session'

import adminDb from './db/admins';
import { Admin } from './db/admins';

import homeRouter from './routes/home';
import newsRouter from './routes/news';
import performanceRouter from './routes/performance';
import projectsRouter from './routes/projects';
import authRouter from './routes/auth';
import adminRouter from "./routes/admin";

import log from './logger';

//set up app and logging
const app = express();
const logger = log.getLogger();
app.use(log.logUnhandledError);

//Header Security
app.disable('x-powered-by');
//Disable CSP in helmet because HTMX breaks
app.use(helmet({contentSecurityPolicy: false}));


//Body parser
app.use(express.urlencoded({extended: false}));


//Session
const randomStr = Math.random().toString(36).substring(2, 15);
app.use(session({
    name: 'dashboardToken',
    secret: process.env.SESSION_SECRET || randomStr,
    resave: false,
    saveUninitialized: false,
    cookie: {
        sameSite: 'strict',
        path: '/',
        secure: false,
        httpOnly: true,
        domain: process.env.DOMAIN || "test",
        maxAge: 24 * 60 * 60 * 1000
    }
}));

app.use(passport.initialize());
app.use(passport.session());


//User Authentication
passport.serializeUser((user, done) => {
    done(null, user)
})

passport.deserializeUser((user: Admin, done) => {
    done(null, { id: user.id, name: user.username });
})

const authUser = (username: string, password: string, done: Function) => {
    adminDb.getAdmin(username)
    .then((user) => {
        if (!user) {
            logger.info('Incorrect login for unknown user: ' + username)
            return done(null, false);
        }
        bcrypt.compare(password, user.pwhash, (err, result) => {
            if (err) {
                logger.error('Error comparing password: ' + err)
                return done(err, false);
            }
            if (result) {
                logger.info('Login successful for user: ' + username);
                return done(null, user);
            } else {
                logger.info('Incorrect login for user: ' + username);
                return done(null, false);
            }
        })
    })
}

passport.use(new LocalStrategy(authUser));



//Routes
if (!process.env.APP_PREFIX) {
  process.env.APP_PREFIX = '/';
}

app.set('view engine', 'ejs');
app.set('views', './views');
app.use('/static', express.static(path.join(process.cwd(), 'static')));

app.use(express.json());
app.use('/home', homeRouter);
app.use('/news', newsRouter);
app.use('/performance', performanceRouter);
app.use('/projects', projectsRouter);
app.use('/login', authRouter);
app.use('/admin', adminRouter);

app.get('/', (req : Request, res : Response) => {
  res.redirect(process.env.APP_PREFIX + 'home');
});

export default app;