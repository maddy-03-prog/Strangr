# Strangr

**Strangr** is a real-time video chat platform that lets you talk to strangers securely. Users must log in via social accounts (Google, Facebook, Snapchat) to ensure a safe and authenticated community.

## Features
- **Real-Time Video Chat**: High-quality WebRTC video and audio.
- **Instant Messaging**: Real-time text chat alongside video.
- **Secure Authentication**: OAuth login required (Google, Facebook, Snapchat).
- **Matchmaking**: Randomly pairs authenticated users.
- **Dark UI**: Modern, sleek interface tailored for night owls.

## Prerequisites
- Node.js (v14+)
- NPM

## Installation

1. **Clone or Download** the project.
2. **Install Dependencies**:
   ```bash
   npm install
   ```
3. **Setup Environment**:
   - Create a `.env` file (see `GOOGLE_AUTH_SETUP.md` for guide).
   - Add your OAuth keys.
   ```env
   GOOGLE_CLIENT_ID=...
   GOOGLE_CLIENT_SECRET=...
   GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback
   SESSION_SECRET=some_random_secret
   ```

## Running Locally

```bash
npm run dev
```
- Open [http://localhost:3000](http://localhost:3000).

## Deployment

### Render / Railway / Heroku
1. Push code to GitHub.
2. Connect repository to your hosting provider.
3. Add Environment Variables in the hosting dashboard (copy from `.env`).
4. Update `GOOGLE_CALLBACK_URL` and Google Cloud Console Redirect URI to your production domain (e.g., `https://your-strangr-app.onrender.com/auth/google/callback`).

## License
© 2024 Strangr. All rights reserved.
