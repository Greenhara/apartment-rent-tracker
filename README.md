# Rent Tracker

A family web app to track apartment rent, utilities, income, expenses, notes, and tasks.

## Setup (one time)

### 1. Create a free Firebase project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **Add project** and follow the steps
3. In your project, click **Build → Authentication → Get started**
4. Enable **Email/Password** sign-in
5. Click **Build → Firestore Database → Create database** and choose **production mode**
6. Click the gear icon → **Project settings** → scroll to **Your apps**
7. Click the web icon (`</>`) and register the app
8. Copy the `firebaseConfig` values

### 2. Add your Firebase keys

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

### 3. Lock Firestore to your family account

This app currently uses one shared family account. It does not yet support safely sharing data between separate accounts. In Firebase Console → **Authentication → Users**, click **Add user** to create the shared account, then copy its UID. Open **Firestore Database → Rules** and replace `PASTE_FAMILY_ACCOUNT_UID` below with that UID:

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null
        && request.auth.uid == 'PASTE_FAMILY_ACCOUNT_UID';
    }
  }
}
```

Click **Publish**. Do not use test mode or the rule `request.auth != null` on its own: either lets other signed-in users access the family's financial data. Keep the account password private and use it only with people who should have access.

Click **Publish** before signing in or adding financial data. Do not use test mode or the rule `request.auth != null` on its own: either lets other signed-in users access the family's financial data. Keep the account password private and use it only with people who should have access.

### 4. Run the app

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (usually `http://localhost:5173`).

## First use

1. Sign in with the shared family account you created in Firebase Console. Separate family accounts are not supported by the current data model.
3. Add properties from the Dashboard
4. Click a property to track monthly payments, utilities, expenses, notes, and tasks

## Features

- **Properties** — add, edit, delete apartments (name, building, rent, tenant)
- **Monthly tracking** — marking rent paid adds the property's default rent to monthly income; also track manual income and utility payments (electric, water, gas, internet, trash)
- **Expenses** — per property per month, with topic, notes, and amount
- **Income summary** — monthly and yearly totals on the Dashboard
- **Notes** — topic + body per property, add/edit/delete
- **Tasks** — one Tasks tab for apartment tasks, shared General tasks, and custom task groups; deadlines and completed tasks are supported
- **Online sync** — data saved in Firebase, shared across devices when logged in
- **Property deletion** — removes the property's monthly records, tasks, notes, and linked ledger entries; calendar events are kept and detached from the property
