const socket = io();

// --- STATE ---
let localStream = null;
let peerConnection = null;
let isSearching = false;
let isConnected = false;
let currentUser = { name: 'You', photo: 'https://via.placeholder.com/40', isActive: false };

// Preferences
let userInterests = [];
let userCountry = 'GLOBAL';
let userMode = 'video';

// --- DOM ELEMENTS ---
const el = {
    // Views
    homeView: document.getElementById('home-view'),
    chatView: document.getElementById('chat-view'),

    // Header
    profilePill: document.getElementById('profile-pill'),
    profileDropdown: document.getElementById('profile-dropdown'),
    headerName: document.getElementById('header-name'),
    headerAvatar: document.getElementById('header-avatar'),

    // Edit Modal
    editModal: document.getElementById('edit-modal'),
    openEditBtn: document.getElementById('open-edit-profile'),
    closeModalBtn: document.getElementById('close-modal'),
    saveProfileBtn: document.getElementById('save-profile-btn'),
    editNameInput: document.getElementById('edit-name'),
    editBioInput: document.getElementById('edit-bio'),

    // Premium Modal
    upgradeModal: document.getElementById('upgrade-modal'),
    openUpgradeBtn: document.getElementById('open-upgrade'),
    closeUpgradeBtn: document.getElementById('close-upgrade'),

    // Controls
    startBtn: document.getElementById('start-btn'),
    modeBtns: document.querySelectorAll('#mode-toggles .toggle-btn'),
    genderBtns: document.querySelectorAll('#gender-toggles .toggle-btn'),
    countrySelect: document.getElementById('country-select'),

    // Chat
    remoteVideo: document.getElementById('remoteVideo'),
    localVideo: document.getElementById('localVideo'),
    chatMessages: document.getElementById('chat-messages'),
    chatForm: document.getElementById('chat-form'),
    msgInput: document.getElementById('msg-input'),
    nextBtn: document.getElementById('next-btn'),
    stopBtn: document.getElementById('stop-btn'),

    // Peer Info
    peerName: document.getElementById('peer-name')
};


// --- INITIALIZATION ---
async function init() {
    try {
        const res = await fetch('/api/me');
        if (res.status === 200) {
            const data = await res.json();
            currentUser = data.user;

            // Check success param from Payment Redirect
            const urlParams = new URLSearchParams(window.location.search);
            if (urlParams.get('upgraded') === 'true') {
                currentUser.isActive = true;
                alert("🎉 Premium Upgraded Successfully!");
                window.history.replaceState({}, document.title, "/");
            }

            updateProfileUI();
        } else {
            console.log("Not logged in");
        }
    } catch (err) {
        console.error("Auth Init Error", err);
    }
}
init();

function updateProfileUI() {
    el.headerName.innerText = currentUser.name;
    if (currentUser.photo) el.headerAvatar.src = currentUser.photo;
    if (el.editNameInput) el.editNameInput.value = currentUser.name;

    // Premium Badge
    if (currentUser.isActive) {
        document.getElementById('header-badge').classList.remove('hidden');
        document.getElementById('header-name').style.color = "#FFD700";
    }
}


// --- EVENT LISTENERS ---

// 1. Profile Dropdown
el.profilePill.addEventListener('click', (e) => {
    e.stopPropagation();
    el.profileDropdown.classList.toggle('show');
});


// 2. Edit Profile Modal
if (el.openEditBtn) {
    el.openEditBtn.addEventListener('click', () => {
        el.editModal.classList.add('active');
        // Pre-fill
        if (document.getElementById('edit-age')) document.getElementById('edit-age').value = currentUser.age || 21;
        document.getElementById('preview-avatar').src = currentUser.photo || 'https://via.placeholder.com/80';
    });
    el.closeModalBtn.addEventListener('click', () => {
        el.editModal.classList.remove('active');
    });

    // Avatar Change (Local Preview)
    document.getElementById('avatar-input').addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (ev) => {
                document.getElementById('preview-avatar').src = ev.target.result;
            }
            reader.readAsDataURL(file);
        }
    });

    el.saveProfileBtn.addEventListener('click', () => {
        const newName = el.editNameInput.value.trim();
        const newAge = document.getElementById('edit-age').value;
        const newPhotoSrc = document.getElementById('preview-avatar').src; // In prod, upload this file

        if (newName && newAge >= 18) {
            currentUser.name = newName;
            currentUser.age = newAge;
            currentUser.photo = newPhotoSrc; // Mock update
            updateProfileUI();
            alert("Profile updated!");
            el.editModal.classList.remove('active');
        } else {
            alert("Name required and Age must be 18+");
        }
    });
}

// 3. Premium / Upgrade Modal
if (el.openUpgradeBtn) {
    el.openUpgradeBtn.addEventListener('click', () => {
        el.upgradeModal.classList.add('active');
    });
    el.closeUpgradeBtn.addEventListener('click', () => {
        el.upgradeModal.classList.remove('active');
    });
}

// 4. Message Panel Logic
const msgBtn = document.getElementById('nav-msg-btn');
const msgPanel = document.getElementById('messages-panel');
const closeMsgBtn = document.getElementById('close-messages');

if (msgBtn && msgPanel) {
    msgBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        msgPanel.classList.toggle('active');
        el.profileDropdown.classList.remove('show');
    });
}

if (closeMsgBtn) {
    closeMsgBtn.addEventListener('click', () => {
        msgPanel.classList.remove('active');
    });
}

// Close panels when clicking outside
document.addEventListener('click', (e) => {
    // Dropdown
    el.profileDropdown.classList.remove('show');

    // Message Panel
    if (msgPanel && msgPanel.classList.contains('active')) {
        if (!msgPanel.contains(e.target) && e.target !== msgBtn && !msgBtn.contains(e.target)) {
            msgPanel.classList.remove('active');
        }
    }
});

// 4. Payment Function
async function buyPlan(planId) {
    try {
        const res = await fetch('/api/payment/create-session', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ planId })
        });
        const data = await res.json();
        if (data.redirectUrl) {
            window.location.href = data.redirectUrl;
        } else {
            alert("Payment init failed");
        }
    } catch (e) { console.error(e); }
}
window.buyPlan = buyPlan; // Export to global scope for HTML onclick

// 5. Mode Toggles (REMOVED - ALWAYS VIDEO)

// 6. Gender Toggles (PREMIUM LOCKED)
el.genderBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        const selected = e.currentTarget.dataset.val;

        // Allow 'everyone' always
        if (selected === 'everyone') {
            setActiveGender(selected);
            return;
        }

        // Check Premium
        if (!currentUser.isActive) {
            el.upgradeModal.classList.add('active');
            return;
        }

        setActiveGender(selected);
    });
});

function setActiveGender(val) {
    el.genderBtns.forEach(b => b.classList.remove('active'));
    el.genderBtns.forEach(b => {
        if (b.dataset.val === val) b.classList.add('active');
    });
}


// 7. START CHAT LOGIC (GLOBAL)
el.startBtn.addEventListener('click', async () => {

    userCountry = el.countrySelect.value;
    // Always Video Mode per strict requirement, 
    // BUT we must gracefully handle permissions.
    userMode = 'video';

    el.startBtn.innerText = "Finding someone to chat with…";
    el.startBtn.disabled = true;

    try {
        // Enumerate first to check what exists
        const devices = await navigator.mediaDevices.enumerateDevices();
        const hasVideo = devices.some(d => d.kind === 'videoinput');
        const hasAudio = devices.some(d => d.kind === 'audioinput');

        if (!hasVideo && userMode === 'video') {
            // Fallback logic if needed, but requirements say "Video Only"
            // Throw specific error to catch below
            throw new Error("NO_CAMERA_DEVICE");
        }

        // Request Media
        localStream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: true
        });

        el.localVideo.srcObject = localStream;
        el.localVideo.muted = true;

        // Success -> Switch View
        el.homeView.style.display = 'none';
        el.chatView.classList.add('active');
        startSearch();

    } catch (err) {
        console.warn("Media Access Error:", err);
        el.startBtn.disabled = false;
        el.startBtn.innerText = "START VIDEO CHAT";

        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
            alert("Camera access denied. Please allow camera permissions in your browser settings to continue.");
        } else if (err.message === 'NO_CAMERA_DEVICE' || err.name === 'NotFoundError') {
            alert("No camera detected. Please connect a webcam.");
        } else {
            alert("Could not access media devices. Please check connections.");
        }
        // Do not switch view if media fails (Strict Mode)
    }
});

// 8. Chat Actions
el.nextBtn.addEventListener('click', () => {
    if (isConnected) disconnectPeer();
    startSearch();
});

el.stopBtn.addEventListener('click', () => {
    disconnectPeer();
    stopSearch();
    el.chatView.classList.remove('active');
    el.homeView.style.display = 'flex'; // Reset to flex for hero

    if (localStream) {
        localStream.getTracks().forEach(t => t.stop());
        localStream = null;
    }
    el.startBtn.innerText = `START ${userMode.toUpperCase()} CHAT`;
});

el.chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = el.msgInput.value.trim();
    if (text) {
        socket.emit('chat-message', text);
        appendMessage(text, 'me');
        el.msgInput.value = '';
    }
});


// --- MATCHMAKING LOGIC ---

// --- MATCHMAKING LOGIC ---

function startSearch() {
    if (isSearching) return;
    isSearching = true;
    isConnected = false;

    appendSystemMessage("🔍 Searching for a partner worldwide...");
    el.peerName.innerText = "Searching...";
    el.remoteVideo.srcObject = null;

    // MANDATORY: Emit user:ready
    socket.emit('user:ready', {
        country: 'GLOBAL',
        mode: 'video',
        interests: []
    });
}

function stopSearch() {
    isSearching = false;
    socket.emit('stop-search');
}

function disconnectPeer() {
    isConnected = false;
    if (peerConnection) {
        peerConnection.close();
        peerConnection = null;
    }
    el.remoteVideo.srcObject = null;
    socket.emit('next-partner');
}


// --- SOCKET EVENTS ---

// MANDATORY: match:found
socket.on('match:found', ({ initiator, peerName, peerPhoto }) => {
    isSearching = false;
    isConnected = true;

    el.peerName.innerText = peerName || "Stranger";
    appendSystemMessage(`Connected to ${peerName || 'someone available'}!`);
    el.startBtn.innerText = "START VIDEO CHAT";
    el.startBtn.disabled = false;

    createPeerConnection(initiator);
});

// MANDATORY: match:ended
socket.on('match:ended', ({ reason }) => {
    if (isConnected) {
        const msg = reason === 'disconnected' ? "Stranger disconnected." : "Stranger left.";
        appendSystemMessage(msg);
        disconnectPeer();

        // Auto Re-queue
        appendSystemMessage("Finding a new match worldwide...");
        // Small delay to ensure clean state
        setTimeout(() => {
            startSearch();
        }, 1000);
    }
});

// Legacy fallback (just in case)
socket.on('peer-disconnected', () => {
    socket.emit('next-partner');
});

socket.on('chat-message', (data) => {
    appendMessage(data.text, 'stranger');
});

socket.on('system-alert', (data) => {
    alert(data.message);
});

socket.on('signal', async (data) => {
    if (!peerConnection) createPeerConnection(false);
    try {
        if (data.type === 'offer') {
            await peerConnection.setRemoteDescription(new RTCSessionDescription(data));
            const answer = await peerConnection.createAnswer();
            await peerConnection.setLocalDescription(answer);
            socket.emit('signal', { type: 'answer', sdp: answer.sdp });
        } else if (data.type === 'answer') {
            await peerConnection.setRemoteDescription(new RTCSessionDescription(data));
        } else if (data.type === 'candidate') {
            await peerConnection.addIceCandidate(new RTCIceCandidate(data.candidate));
        }
    } catch (e) { console.error(e); }
});
function getActiveGender() {
    let g = 'everyone';
    el.genderBtns.forEach(b => {
        if (b.classList.contains('active')) g = b.dataset.val;
    });
    return g;
}

function stopSearch() {
    isSearching = false;
    socket.emit('stop-search');
}

function disconnectPeer() {
    isConnected = false;
    if (peerConnection) {
        peerConnection.close();
        peerConnection = null;
    }
    el.remoteVideo.srcObject = null;
    socket.emit('next-partner');
}


// --- SOCKET EVENTS ---

socket.on('matched', ({ initiator, peerName, peerPhoto }) => {
    isSearching = false;
    isConnected = true;

    el.peerName.innerText = peerName || "Stranger";
    appendSystemMessage(`You are talking to ${peerName || 'someone new'}!`);

    createPeerConnection(initiator);
});

socket.on('peer-disconnected', () => {
    if (isConnected) {
        appendSystemMessage("Peer disconnected. Searching...");
        disconnectPeer();
        setTimeout(startSearch, 1500);
    }
});

socket.on('chat-message', (data) => {
    appendMessage(data.text, 'stranger');
});

socket.on('system-alert', (data) => {
    alert(data.message); // Fallback for backend messages
});

socket.on('signal', async (data) => {
    if (!peerConnection) createPeerConnection(false);
    try {
        if (data.type === 'offer') {
            await peerConnection.setRemoteDescription(new RTCSessionDescription(data));
            const answer = await peerConnection.createAnswer();
            await peerConnection.setLocalDescription(answer);
            socket.emit('signal', { type: 'answer', sdp: answer.sdp });
        } else if (data.type === 'answer') {
            await peerConnection.setRemoteDescription(new RTCSessionDescription(data));
        } else if (data.type === 'candidate') {
            await peerConnection.addIceCandidate(new RTCIceCandidate(data.candidate));
        }
    } catch (e) { console.error(e); }
});


// --- WEBRTC ---
// For production, fetch this from /api/ice-servers
const rtcConfig = {
    iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' }
    ]
};

function createPeerConnection(isInitiator) {
    if (peerConnection) peerConnection.close();
    peerConnection = new RTCPeerConnection(rtcConfig);

    if (localStream && userMode !== 'text') {
        localStream.getTracks().forEach(track => peerConnection.addTrack(track, localStream));
    }

    peerConnection.ontrack = (e) => {
        el.remoteVideo.srcObject = e.streams[0];
    };

    peerConnection.onicecandidate = (e) => {
        if (e.candidate) socket.emit('signal', { type: 'candidate', candidate: e.candidate });
    };

    if (isInitiator) {
        peerConnection.createOffer()
            .then(desc => peerConnection.setLocalDescription(desc))
            .then(() => socket.emit('signal', { type: 'offer', sdp: peerConnection.localDescription.sdp }));
    }
}


// --- UI HELPERS ---
function appendMessage(text, sender) {
    const div = document.createElement('div');
    div.className = `message-bubble ${sender}`;
    div.innerText = text;
    el.chatMessages.appendChild(div);
    el.chatMessages.scrollTop = el.chatMessages.scrollHeight;
}

function appendSystemMessage(text) {
    const div = document.createElement('div');
    div.style.textAlign = 'center';
    div.style.fontSize = '0.8rem';
    div.style.color = '#777';
    div.style.margin = '10px 0';
    div.innerText = text;
    el.chatMessages.appendChild(div);
}
