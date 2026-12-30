<div align="center">

<img src="./assets/images/icon.png" alt="Auth Expo app icon" width="112" />

# Auth Expo

**Google and GitHub sign-in for Android and web, with the OAuth secrets kept on the server.**

One Expo project holds both the app and its auth backend.

![Expo SDK 55](https://img.shields.io/badge/Expo-SDK_55-000020?logo=expo&logoColor=white)
![React Native 0.83](https://img.shields.io/badge/React_Native-0.83-0072DE?logo=react&logoColor=white)
![TypeScript 5.9](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)

[How it works](#how-it-works) · [Get started](#get-started) · [Run on a phone](#run-on-a-physical-android-phone) · [Troubleshooting](#troubleshooting)

</div>

## Features

- Sign in with Google or GitHub through one shared flow
- Client secrets used only in Expo Router API routes
- PKCE for Google sign-in
- A 7-day app session issued as a signed JWT
- Encrypted token storage on the device with SecureStore
- Screens that switch automatically between signed-in and signed-out users

## How it works

An app installed on someone's phone can't keep a secret, because anyone can unpack it. So the app never talks to Google or GitHub with a client secret. It asks its own small backend to do that part.

```mermaid
sequenceDiagram
    actor User
    participant App
    participant API as API routes
    participant Provider as Google or GitHub

    User->>App: Tap "Continue with..."
    App->>API: GET /api/auth/authorize
    API->>Provider: Redirect to the sign-in page
    User->>Provider: Approve access
    Provider->>API: GET /api/auth/callback with a code
    API->>App: Redirect back with the code
    App->>API: POST /api/auth/token with the code
    API->>Provider: Exchange code and client secret
    Provider->>API: Access token, then user profile
    API->>App: Signed app JWT
    App->>User: Home screen
```

### The concepts in short

| Concept | What it does here |
| --- | --- |
| **Authorization code** | A short-lived code the provider returns after sign-in. It is useless without the client secret, so passing it through the app is safer than passing a token. |
| **State** | A random value sent with the request and checked on return, so the app only accepts a response to a sign-in it started. |
| **PKCE** | The app sends a hash of a random value first and reveals the value later. A stolen code can't be exchanged without it. Used for Google. |
| **Deep link** | `authexpo://` is the address that brings the user from the browser back to the installed app. On web, the callback returns to the site instead. |
| **App JWT** | The backend's own token holding the user's ID, name, email and picture. The provider's access token never reaches the app. |
| **Protected routes** | `Stack.Protected` shows the home screen only when a user is signed in, and the login screen only when not. |

## Tech stack

| Area | Tools |
| --- | --- |
| App | Expo SDK 55, React Native, React 19, TypeScript |
| Navigation and backend | Expo Router screens and API routes |
| Authentication | `expo-auth-session`, `expo-web-browser`, `jose` |
| Storage | `expo-secure-store` |
| Builds | EAS Build |

## Get started

You need [Bun](https://bun.sh), a Google account and a GitHub account.

### 1. Install

```bash
git clone https://github.com/MithuBitz/auth-expo-hunt.git
cd auth-expo-hunt
bun install
```

### 2. Create the OAuth apps

Both providers use the same callback URL:

```text
http://localhost:8081/api/auth/callback
```

- **Google:** in [Google Cloud Console](https://console.cloud.google.com/apis/credentials), create an OAuth client ID of type **Web application** and add the URL under **Authorized redirect URIs**. Use this type for the Android app too, since the backend is what talks to Google.
- **GitHub:** in [Developer settings](https://github.com/settings/developers), create an **OAuth App** and set the URL as its **Authorization callback URL**.

### 3. Add the environment variables

Copy `.env.sample` to `.env` and fill it in:

| Variable | Value |
| --- | --- |
| `GOOGLE_CLIENT_ID` | From Google Cloud Console |
| `GOOGLE_CLIENT_SECRET` | From Google Cloud Console |
| `GITHUB_CLIENT_ID` | From your GitHub OAuth App |
| `GITHUB_CLIENT_SECRET` | From your GitHub OAuth App |
| `JWT_SECRET` | A long random string that signs the app's tokens |

To generate a `JWT_SECRET`:

```bash
bun -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

> [!WARNING]
> Never commit `.env`, and never add the `EXPO_PUBLIC_` prefix to these names. That prefix puts the value inside the app, where anyone can read it.

### 4. Start it

```bash
bun run start
```

Press `w` to open the web version at `http://localhost:8081`.

## Run on a physical Android phone

The project uses a development build rather than Expo Go.

1. Build and install the app. In your own copy of the project, run `bunx eas-cli init` first to link it to your Expo account.

   ```bash
   bunx eas-cli build --profile development --platform android
   ```

2. Turn on USB debugging, connect the phone, and forward the port:

   ```bash
   adb reverse tcp:8081 tcp:8081
   ```

3. Run `bun run start` and open the installed app.

**Why the port forwarding?** On a phone, `localhost` means the phone itself. `adb reverse` points it at your computer, where the API routes run. Repeat the command after you reconnect the phone.

## Project structure

```text
src/
├── app/
│   ├── _layout.tsx              Auth provider and protected routes
│   ├── index.tsx                Home screen (signed in)
│   ├── login.tsx                Login screen (signed out)
│   └── api/auth/
│       ├── authorize+api.ts     Sends the user to the provider
│       ├── callback+api.ts      Returns the user to the app or website
│       └── token+api.ts         Exchanges the code and issues the JWT
├── constants/index.ts           Base URL, provider URLs and env values
└── context/auth-context.tsx     signIn, signOut and session restore
```

Any screen can use the session:

```tsx
const { user, signIn, signOut, isLoading } = useAuth();
```

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `redirect_uri_mismatch` from Google | Add the exact callback URL from step 2 to the authorized redirect URIs. |
| The phone's browser can't reach `localhost:8081` | Run `adb reverse tcp:8081 tcp:8081` and check that `adb devices` lists the phone. |
| Sign-in finishes but the app doesn't open | Use the development build. Expo Go doesn't handle `authexpo://` links. |
| "Missing Google client ID" or "Missing Github client ID" | Fill in `.env`, then restart the dev server. |

## Current limits

- **Local development only.** `BASE_URL` in `src/constants/index.ts` is set to `http://localhost:8081`. Preview and production builds need the API routes deployed to a public `https` address, with `BASE_URL` and both OAuth apps updated to match.
- **Web sessions end on reload.** SecureStore doesn't support web, so the token stays in memory there.
- **The app reads the JWT but doesn't verify it.** Any API route you add must verify the token's signature before trusting it.
- **iOS isn't set up.** The project has no iOS bundle identifier yet.

## Scripts

| Command | Purpose |
| --- | --- |
| `bun run start` | Start the dev server |
| `bun run android` | Start and open on Android |
| `bun run web` | Start and open in the browser |
| `bun run lint` | Run ESLint |
| `bunx tsc --noEmit` | Check types |
