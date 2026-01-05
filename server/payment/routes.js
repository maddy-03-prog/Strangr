const express = require('express');
const router = express.Router();

// Mock database update for demo purposes
// In production, use MongoDB/Postgres
const { users } = require('../utils/userStore');

// Mock Plans Config
const PLANS = {
    'plus': { name: 'Plus', price: 99, currency: 'INR', duration: 7 },
    'pro': { name: 'Pro', price: 299, currency: 'INR', duration: 30 },
    'elite': { name: 'Elite', price: 799, currency: 'INR', duration: 365 }
};

// Initiate Payment (Mock / Placeholder for Stripe/Razorpay)
router.post('/create-session', (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ error: 'Unauthorized' });

    const { planId } = req.body;
    const plan = PLANS[planId];
    if (!plan) return res.status(400).json({ error: 'Invalid plan' });

    // HERE: Interact with Stripe/Razorpay API
    // const session = await stripe.checkout.sessions.create({...})

    // For DEMO: Return a fake success URL directly
    // In real app, return { url: session.url } or { orderId: ... }

    console.log(`Creating payment session for User: ${req.user.name}, Plan: ${planId}`);

    res.json({
        success: true,
        message: 'Payment Initiated',
        // Mocking a direct success for user verification without real cards
        redirectUrl: `/api/payment/mock-success?plan=${planId}`
    });
});

// Mock Success Callback (Simulates Webhook)
router.get('/mock-success', (req, res) => {
    if (!req.isAuthenticated()) return res.redirect('/login');

    const planId = req.query.plan;

    // Update Passport User Session
    req.user.plan = planId;
    req.user.isActive = true;
    req.user.expiresAt = Date.now() + (PLANS[planId].duration * 24 * 60 * 60 * 1000); // Days to Ms

    // Update In-Memory Socket User if connected (UserStore)
    // We can't easily reach socket from here without global IO, 
    // but the client will reload or fetch /api/me to see changes.

    console.log(`User ${req.user.name} upgraded to ${planId}`);

    // Redirect back to home with success flag
    res.redirect('/?upgraded=true');
});

// Webhook Handler (Real Stripe/Razorpay would hit this)
router.post('/webhook', (req, res) => {
    // Verify signature
    // Update DB
    res.status(200).send('OK');
});

module.exports = router;
