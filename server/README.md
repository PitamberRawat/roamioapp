# Roamio API Server

Express + MongoDB backend for Roamio auth and cloud sync.

## Setup

1. Create a free [MongoDB Atlas M0](https://www.mongodb.com/cloud/atlas) cluster.
2. Copy `.env.example` to `.env` and fill in `MONGODB_URI` and JWT secrets.
3. Install and run:

```bash
cd server
npm install
npm run dev
```

API runs at `http://localhost:3000`.

## Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/health` | No | Health check |
| POST | `/auth/register` | No | Create account |
| POST | `/auth/login` | No | Sign in |
| POST | `/auth/refresh` | No | Refresh access token |
| GET | `/auth/me` | Yes | Current user |
| POST | `/auth/logout` | Yes | Sign out |
| POST | `/sync/push` | Yes | Upload local changes |
| GET | `/sync/pull?since=0` | Yes | Download changes since timestamp |

## Mobile app config

In the project root `.env`:

```
API_BASE_URL=http://localhost:3000
```

- **Android emulator:** use `http://10.0.2.2:3000`
- **iOS simulator:** use `http://localhost:3000`
- **Physical device:** use your machine's LAN IP, e.g. `http://192.168.1.5:3000`

Restart Metro after changing `.env`.
