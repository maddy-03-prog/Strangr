const { activePairs } = require('../utils/userStore');

module.exports = (io, socket) => {

    // Relay signaling messages
    socket.on('signal', (data) => {
        const partnerId = activePairs.get(socket.id);
        if (partnerId) {
            io.to(partnerId).emit('signal', {
                sender: socket.id,
                ...data
            });
        }
    });

};
