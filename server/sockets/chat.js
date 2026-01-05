const { activePairs, users } = require('../utils/userStore');

module.exports = (io, socket) => {

    socket.on('chat-message', (msg) => {
        const partnerId = activePairs.get(socket.id);
        if (partnerId) {
            io.to(partnerId).emit('chat-message', {
                text: msg,
                senderName: socket.user.name,
                senderPhoto: socket.user.photo
            });
        }
    });

    socket.on('typing:start', () => {
        const partnerId = activePairs.get(socket.id);
        if (partnerId) io.to(partnerId).emit('typing:start');
    });

    socket.on('typing:stop', () => {
        const partnerId = activePairs.get(socket.id);
        if (partnerId) io.to(partnerId).emit('typing:stop');
    });

    /* Safety & Reporting */
    socket.on('report-user', (data) => {
        // data: { targetId, reason }
        console.log(`REPORT: User ${socket.id} reported partner for: ${data.reason}`);
        // In production, save to DB
    });

    socket.on('block-user', (targetId) => {
        // Add to block list in session for this run
        if (!socket.user.blocked) socket.user.blocked = new Set();
        socket.user.blocked.add(targetId);

        // Disconnect if currently matched
        const partnerId = activePairs.get(socket.id);
        if (partnerId === targetId) {
            // Force disconnect logic
            // This is handled by 'next-partner' usually, but good to ensure
        }
    });
};
