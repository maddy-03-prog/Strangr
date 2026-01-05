require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const session = require('express-session');
const passport = require('passport');

// Setup Utils & Config
require('./server/config/passport')(passport);
const { users } = require('./server/utils/userStore');

// App Setup
const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Session
const sessionMiddleware = session({
    secret: process.env.SESSION_SECRET || 'strangr_secret_key',
    resave: false,
    saveUninitialized: false
});

// Middleware
app.use(express.json());
app.use(sessionMiddleware);
app.use(passport.initialize());
app.use(passport.session());
app.use(express.static(path.join(__dirname, 'public')));

// Routes
const authRoutes = require('./server/auth/routes');
const paymentRoutes = require('./server/payment/routes');
app.use('/auth', authRoutes);
app.use('/api/payment', paymentRoutes);

app.get('/login', (req, res) => {
    if (req.isAuthenticated()) return res.redirect('/');
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.get('/logout', (req, res, next) => {
    req.logout((err) => {
        if (err) return next(err);
        res.redirect('/login');
    });
});

app.get('/api/me', (req, res) => {
    if (req.isAuthenticated()) {
        res.json({ authenticated: true, user: req.user });
    } else {
        res.status(401).json({ authenticated: false });
    }
});

app.get('/', (req, res, next) => {
    if (req.isAuthenticated()) return next();
    res.redirect('/login');
}, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});


// --- SOCKET.IO ---
const wrap = middleware => (socket, next) => middleware(socket.request, {}, next);
io.use(wrap(sessionMiddleware));
io.use(wrap(passport.initialize()));
io.use(wrap(passport.session()));

io.use((socket, next) => {
    const user = socket.request.user;
    if (user) {
        socket.user = user;
        users.set(socket.id, {
            id: socket.id,
            user: user,
            preferences: {}
        });
        next();
    } else {
        next(new Error("Unauthorized"));
    }
});

// Import Socket Handlers
const matchmakingHandler = require('./server/sockets/matchmaking');
const chatHandler = require('./server/sockets/chat');
const webrtcHandler = require('./server/sockets/webrtc');

io.on('connection', (socket) => {
    console.log(`User connected: ${socket.user.name} (${socket.id})`);

    // Attach Handlers
    matchmakingHandler(io, socket);
    chatHandler(io, socket);
    webrtcHandler(io, socket);
});

const PORT = 3000;
server.listen(PORT, () => {
    console.log(`🚀 Strangr backend running on port ${PORT}`);
});
