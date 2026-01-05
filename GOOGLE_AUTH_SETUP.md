# Strangr - Google OAuth Setup Guide

To login to **Strangr**, you must generate a valid **Client ID** and **Client Secret** from Google.

## 1. Create a Project
1. Go to [Google Cloud Console](https://console.cloud.google.com/).
2. Click the project dropdown (top left) → "New Project".
3. Name it `Strangr` and Create.

## 2. Configure OAuth Consent Screen
1. On the left sidebar, go to **APIs & Services** > **OAuth consent screen**.
2. Select **External** and click **Create**.
3. **App Information**:
   - App name: `Strangr`
   - User support email: Select your email.
   - Developer contact email: Enter your email.
4. Click **Save and Continue** (skip Scopes and Test Users for now/set locally).

## 3. Create Credentials
1. Go to **APIs & Services** > **Credentials**.
2. Click **+ CREATE CREDENTIALS** (top) > **OAuth client ID**.
3. **Application type**: Select **Web application**.
4. **Name**: `Strangr Localhost`.
5. **Authorized JavaScript origins**:
   - Click "ADD URI"
   - Enter: `http://localhost:3000`
6. **Authorized redirect URIs**:
   - Click "ADD URI"
   - Enter **EXACTLY**: `http://localhost:3000/auth/google/callback`

## 4. Copy Keys to .env
1. A popup will show "OAuth client created".
2. Copy **Your Client ID**.
3. Copy **Your Client Secret**.

## 5. Update Your Project
1. Open the file `.env` in your project root.
2. Paste the values:

```env
GOOGLE_CLIENT_ID=your_copied_client_id_here
GOOGLE_CLIENT_SECRET=your_copied_client_secret_here
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback
```
