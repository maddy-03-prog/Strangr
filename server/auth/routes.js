const express = require('express');
const passport = require('passport');
const router = express.Router();

// Google
router.get('/google', passport.authenticate('google', { scope: ['profile'] }));
router.get('/google/callback',
    passport.authenticate('google', { failureRedirect: '/login' }),
    (req, res) => res.redirect('/')
);

// Facebook
router.get('/facebook', passport.authenticate('facebook'));
router.get('/facebook/callback',
    passport.authenticate('facebook', { failureRedirect: '/login' }),
    (req, res) => res.redirect('/')
);

// Snapchat
router.get('/snapchat', passport.authenticate('snapchat', { scope: ['user.display_name', 'user.bitmoji.avatar'] }));
router.get('/snapchat/callback',
    passport.authenticate('snapchat', { failureRedirect: '/login' }),
    (req, res) => res.redirect('/')
);

module.exports = router;
