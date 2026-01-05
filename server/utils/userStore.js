const users = new Map(); // socketId -> userObject
const waitingQueue = []; // Array of socketIds
const activePairs = new Map(); // socketId -> socketId

module.exports = {
    users,
    waitingQueue,
    activePairs
};
