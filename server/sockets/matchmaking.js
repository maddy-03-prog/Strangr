const { users, waitingQueue, activePairs } = require('../utils/userStore');

module.exports = (io, socket) => {

    // User is ready to chat (MANDATORY EVENT)
    socket.on('user:ready', (data) => {
        // data: { interests: [], country } provided by frontend

        // Prevent duplicate queue or active state
        if (activePairs.has(socket.id)) return;
        if (waitingQueue.includes(socket.id)) return;

        // Update user state
        const user = users.get(socket.id);
        if (user) {
            user.preferences = data || {};
            user.preferences.country = 'GLOBAL'; // Enforce Global
            user.preferences.mode = 'video';     // Enforce Video
        }

        // Add to global FIFO queue
        waitingQueue.push(socket.id);

        // Try to match immediately
        tryMatch(io);
    });

    // Handle manual stop
    socket.on('stop-search', () => {
        removeFromQueue(socket.id);
    });

    // Handle Next / Skip
    socket.on('next-partner', () => {
        handleEndMatch(io, socket, false);
    });

    // Handle Disconnect
    socket.on('disconnect', () => {
        handleEndMatch(io, socket, true);
        users.delete(socket.id);
    });
};

function tryMatch(io) {
    if (waitingQueue.length < 2) return;

    // FIFO: Get head of queue (Longest waiting user)
    const user1Id = waitingQueue.shift();
    const s1 = io.sockets.sockets.get(user1Id);

    // Validate User 1 (Cleanup if dead)
    if (!s1) {
        tryMatch(io);
        return;
    }

    // Find User 2 (Next available)
    let user2Id = null;
    let matchIndex = -1;

    for (let i = 0; i < waitingQueue.length; i++) {
        const candidateId = waitingQueue[i];
        const s2 = io.sockets.sockets.get(candidateId);

        if (!s2) continue; // Skip dead sockets

        // Validate Identity (No Self Match)
        if (s1.user.id === s2.user.id && s1.user.provider === s2.user.provider) {
            continue;
        }

        // Match Found
        user2Id = candidateId;
        matchIndex = i;
        break;
    }

    if (!user2Id) {
        // No match found, push User 1 back to FRONT (High Priority)
        waitingQueue.unshift(user1Id);
        return;
    }

    // Remove User 2 from queue
    waitingQueue.splice(matchIndex, 1);
    const s2 = io.sockets.sockets.get(user2Id);

    // Register Match
    activePairs.set(user1Id, user2Id);
    activePairs.set(user2Id, user1Id);

    // Common Interests
    const p1 = users.get(user1Id).preferences || {};
    const p2 = users.get(user2Id).preferences || {};
    const common = (p1.interests || []).filter(x => (p2.interests || []).includes(x));

    // Emit match:found ( MANDATORY )
    s1.emit('match:found', {
        initiator: true, // Will create Offer
        peerName: s2.user.name,
        peerPhoto: s2.user.photo,
        peerCountry: 'Global',
        commonInterests: common
    });

    s2.emit('match:found', {
        initiator: false, // Will wait for Offer
        peerName: s1.user.name,
        peerPhoto: s1.user.photo,
        peerCountry: 'Global',
        commonInterests: common
    });
}

function removeFromQueue(socketId) {
    const idx = waitingQueue.indexOf(socketId);
    if (idx !== -1) waitingQueue.splice(idx, 1);
}

function handleEndMatch(io, socket, isDisconnect) {
    removeFromQueue(socket.id);

    const partnerId = activePairs.get(socket.id);
    if (partnerId) {
        // Emit match:ended ( MANDATORY )
        // Tell partner that match ended
        io.to(partnerId).emit('match:ended', { reason: isDisconnect ? 'disconnected' : 'skipped' });

        activePairs.delete(socket.id);
        activePairs.delete(partnerId);
    }
}
