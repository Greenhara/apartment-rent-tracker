# Rent Tracker

A family web app to track apartment rent, utilities, income, expenses, notes, and tasks.

## Setup (one time)

### 1. Create a free Firebase project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **Add project** and follow the steps
3. In your project, click **Build → Authentication → Get started**
4. Enable **Email/Password** sign-in
5. Click **Build → Firestore Database → Create database**
6. Start in **test mode** (or production with rules below)
7. Click the gear icon → **Project settings** → scroll to **Your apps**
8. Click the web icon (`</>`) and register the app
9. Copy the `firebaseConfig` values

### 2. Add your Firebase keys

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

### 3. Firestore security rules (recommended)

In Firebase Console → Firestore → Rules, paste:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

This lets any logged-in family member read and write all data.

### 4. Run the app

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (usually `http://localhost:5173`).

## First use

1. Open the app and click **Create family account**
2. Use one email/password your family shares (or each person creates their own account)
3. Add properties from the Dashboard
4. Click a property to track monthly payments, utilities, expenses, notes, and tasks

## Features

- **Properties** — add, edit, delete apartments (name, building, rent, tenant)
- **Monthly tracking** — rent paid checkbox, manual income, utility checkboxes (electric, water, gas, internet, trash)
- **Expenses** — per property per month, with topic, notes, and amount
- **Income summary** — monthly and yearly totals on the Dashboard
- **Notes** — topic + body per property, add/edit/delete
- **Tasks** — deadlines; completed tasks collapse under "Completed" (like Google Tasks)
- **Online sync** — data saved in Firebase, shared across devices when logged in
