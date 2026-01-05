const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const FacebookStrategy = require('passport-facebook').Strategy;
const SnapchatStrategy = require('passport-snapchat').Strategy;

module.exports = function (passport) {
    passport.serializeUser((user, done) => {
        done(null, user);
    });

    passport.deserializeUser((user, done) => {
        done(null, user);
    });

    // Google
    if (process.env.GOOGLE_CLIENT_ID) {
        passport.use(new GoogleStrategy({
            clientID: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            callbackURL: process.env.GOOGLE_CALLBACK_URL || "/auth/google/callback"
        }, (accessToken, refreshToken, profile, done) => {
            return done(null, {
                id: profile.id,
                name: profile.displayName,
                photo: profile.photos[0]?.value,
                provider: 'google'
            });
        }));
    }

    // Facebook
    if (process.env.FACEBOOK_APP_ID) {
        passport.use(new FacebookStrategy({
            clientID: process.env.FACEBOOK_APP_ID,
            clientSecret: process.env.FACEBOOK_APP_SECRET,
            callbackURL: process.env.FACEBOOK_CALLBACK_URL || "/auth/facebook/callback",
            profileFields: ['id', 'displayName', 'photos']
        }, (accessToken, refreshToken, profile, done) => {
            return done(null, {
                id: profile.id,
                name: profile.displayName,
                photo: profile.photos[0]?.value,
                provider: 'facebook'
            });
        }));
    }

    // Snapchat
    if (process.env.SNAPCHAT_CLIENT_ID) {
        passport.use(new SnapchatStrategy({
            clientID: process.env.SNAPCHAT_CLIENT_ID,
            clientSecret: process.env.SNAPCHAT_CLIENT_SECRET,
            callbackURL: process.env.SNAPCHAT_CALLBACK_URL || "/auth/snapchat/callback",
            profileFields: ['id', 'displayName', 'bitmoji']
        }, (accessToken, refreshToken, profile, done) => {
            return done(null, {
                id: profile.id,
                name: profile.displayName,
                photo: profile.bitmoji?.avatar,
                provider: 'snapchat'
            });
        }));
    }
};
