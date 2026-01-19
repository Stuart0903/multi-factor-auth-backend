import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import session from 'express-session';
import passport from 'passport';
import connectDB from './config/dbconnect.js';
import authRoutes from './routes/auth.routes.js';
import "../src/config/passportConfig.js"


dotenv.config();

const app = express();
connectDB();

const PORT = process.env.PORT || 3000;

// Middleware
const corsOptions = {
    origin: ['http://localhost:5000'],
    credentials: true,
};


app.use(cors(corsOptions));
app.use(express.json({limit: '10mb'}));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(session({
    secret: process.env.SESSION_SECRET || 'defaultsecret',
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 24 * 60 * 60 * 1000, 
        secure: process.env.NODE_ENV === 'production',
        httpOnly: true,
        sameSite: 'strict',
    } // Set to true if using HTTPS
}));
app.use(passport.initialize());
app.use(passport.session());


// Routes
app.use('/api/auth', authRoutes);

app.get('/', (req, res) => {
    res.send("Multi-Factor Authentication Backend System is running.");
});

app.listen(PORT, () => {
    console.log(`Server is listening on port ${PORT}`);
});

