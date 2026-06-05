# DoorDash Spending Tracker

Expo (React Native) mobile app + Node.js/Express backend that uses Plaid to pull and display DoorDash transaction data, track daily budgets, and support manual order entry.

## AI Use

This project was built with **Claude Code** assisting on coding — including app structure, Plaid integration, UI screens, and backend routes. Design and product direction were human-led; Claude Code helped implement and iterate on the codebase.

## Project Structure

```
doordash-spending-tracker/
├── backend/          # Express API + Plaid integration
└── mobile/           # Expo React Native app
```

## Setup

### 1. Backend

```bash
cd backend
cp .env.example .env
# Fill in your Plaid credentials from https://dashboard.plaid.com
npm install
npm run dev
```

### 2. Mobile App

```bash
cd mobile
npm install
npx expo start
```

On a physical device, update `mobile/constants/api.ts` with your machine's local IP address.

## Data Sources

The app supports two ways to populate your transaction feed:

1. **Plaid bank sync** — Connect a bank via Plaid Link. The backend filters transactions whose merchant name contains DoorDash and returns them to the app.
2. **Manual entry** — Add, edit, or delete orders yourself from the Home screen (`+` button or “Did we miss anything?”). Manual orders are stored locally on the device and merged with Plaid data.

There is no sample or demo transaction data. If no bank is connected and no orders have been added manually, charts and lists will be empty.

### Plaid Sandbox (current environment)

The backend is configured to use **Plaid Sandbox** by default (`PLAID_ENV=sandbox` in `backend/.env`). This means:

- You connect test institutions through Plaid Link (not a real bank account).
- Transaction data comes from Plaid’s sandbox environment after linking.
- To go live, set `PLAID_ENV=production` and use your production Plaid secret in `.env`.

See [Plaid Setup](#plaid-setup) below for credentials.

## Features

- **Dashboard** — Daily, weekly, monthly, and yearly DoorDash spend with bar charts
- **Bank sync** — Connect a bank via Plaid to auto-import DoorDash transactions
- **Manual orders** — Add orders manually when bank sync isn’t available or to fill gaps
- **Budget tracking** — Set a monthly budget (Settings) and adjust a daily limit inline on the Home tab

## Budget Traffic Light Methodology

The **Daily** tab on Home uses a traffic-light system to show how today’s spending compares to your daily budget.

### How the daily budget is calculated

```
dailyBudget = dailyBudgetOverride ?? (monthlyBudget / 30)
dailyProgress = todaySpent / dailyBudget
```

- **Monthly budget** — Set in Settings (default $200). Stored on device.
- **Daily budget** — Either your custom daily override (adjusted with +/- on Home) or monthly ÷ 30.
- **Today’s spend** — Sum of all transactions (Plaid + manual) dated today.

### Traffic light states

| State | Condition | Colors | Emojis |
|-------|-----------|--------|--------|
| **Green — under budget** | `dailyProgress < 80%` | Green card (`#EBF5E2`), dark green text (`#2A5228`), green progress bar (`#88BE5A`) | 🍲 ✨ 💚 |
| **Yellow — approaching limit** | `80% ≤ dailyProgress < 100%` | Same green palette | 😅 ✨ 💚 |
| **Red — over budget** | `dailyProgress ≥ 100%` | Red-tinted card (`#FFF0F0`), red text/bar (`#D94040`) | 😬 🚨 🔴 |

When over budget, the “remaining today” amount shows `$0.00` and the tip card reads **⚠️ Over budget**.

The **Streak** screen (Monthly → View All) uses the same ratio logic on its progress ring:

- **Green** — under 80% of monthly budget used
- **Orange** — 80–99%
- **Red** — 100% or more

## Plaid Setup

1. Sign up at https://dashboard.plaid.com
2. Create an app and get your `client_id` and sandbox `secret`
3. Add them to `backend/.env`:
   ```
   PLAID_CLIENT_ID=...
   PLAID_SECRET=...
   PLAID_ENV=sandbox
   PORT=3001
   ```
4. The app uses Plaid Link (via the backend) to securely connect a bank account

> In production: store access tokens in a database (e.g. PostgreSQL) instead of in-memory file storage.
