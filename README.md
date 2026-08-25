# Duty Roster App (Expo + Firebase)

Covers Sprint 1 (roles/auth), Sprint 2 (roster management), Sprint 3 (2-level
shift exchange approval). Sprint 4 (ZKTeco hardware sync) is intentionally
skipped, as requested.

## What's included

- Email/password **signup with email verification** and **login** (Task 1, 3)
- Role model: `Admin`, `Dept_Head`, `TL`, `Employee` (Task 1)
- Team Leader: draft a monthly roster, add shift assignments, submit for
  approval (Task 4, 5)
- Department Head: approve/reject submitted rosters (Task 5)
- Employee dashboard: shows only their **approved** shifts (Task 6)
- Filterable department-wide roster grid (Task 7)
- Employee shift-exchange request (Task 8)
- Team Leader L1 approval of exchange requests (Task 9)
- Department Head L2 final approval — automatically swaps the two shifts in
  the roster on approval (Task 10)

## 1. Firebase project setup (one-time, in the Firebase console)

1. Go to console.firebase.google.com → your project `daily-roster-ea6d3`.
2. **Authentication** → Sign-in method → enable **Email/Password**.
3. **Firestore Database** → create a database (production mode is fine).
4. **Firestore → Rules** tab → paste the contents of `firestore.rules`
   (included in this project) → Publish.
   - These rules let signed-in + email-verified users read data, and
     restrict roster/shift/exchange writes to the appropriate roles.
5. That's it — the `firebaseConfig.js` file already has your project's
   config (the one you pasted), so no extra keys are needed.

> Note: `getAnalytics()` from your snippet was removed in `firebaseConfig.js`
> because Firebase Analytics is a **web-only** SDK and will crash a React
> Native app. Everything else (Auth + Firestore) is wired up as-is.

## 2. Install prerequisites on your computer

You need **Node.js** (v18 or v20 LTS) and **npm** installed. Check with:

```bash
node -v
npm -v
```

Install the Expo CLI is not required globally — `npx` handles it.

To run on a physical phone, install the **Expo Go** app from the App Store /
Google Play. To run on an emulator, install Android Studio (Android) or
Xcode (iOS, Mac only).

## 3. Install project dependencies

From inside the `roster-app` folder:

```bash
cd roster-app
npm install
```

This installs everything listed in `package.json`:
`expo`, `firebase`, `@react-navigation/native`, `@react-navigation/native-stack`,
`react-native-screens`, `react-native-safe-area-context`,
`@react-native-async-storage/async-storage`, `@react-native-picker/picker`,
`@react-native-community/datetimepicker`.

## 4. Run the app

```bash
npx expo start
```

This opens the Expo dev tools in your terminal (and a QR code).

- **On your phone**: open the Expo Go app and scan the QR code (same Wi-Fi
  network as your computer).
- **Android emulator**: press `a` in the terminal.
- **iOS simulator** (Mac only): press `i` in the terminal.
- **Web** (quick preview): press `w`.

## 5. Try it out

1. On first launch you'll see the **Login** screen → tap "Sign up".
2. Create an account: enter name, email, password, **Department** (e.g.
   `Operations`), and pick a **Role**.
   - For a first test, create at least 3 accounts in the *same department*:
     one `TL`, one `Dept_Head`, one `Employee`.
3. After signup, you'll land on a **Verify your email** screen. Check your
   inbox, tap the verification link, then tap **"I've verified"** in the app.
4. Once verified, you're routed to your role-based **Home** screen:
   - **TL** → "Draft / Submit Roster": create a draft, add shifts (date,
     shift type, employee), then "Submit for Approval".
   - **Dept_Head** → "Approve Rosters": open the submitted roster, review
     shifts, Approve or Reject.
   - **Employee** → "My Schedule": once the roster is approved, their shifts
     appear here. They can also go to "Request Shift Exchange" to propose a
     swap with a colleague.
   - **TL** → "Exchange Requests (L1 Approval)": approve/reject pending swap
     requests.
   - **Dept_Head** → "Exchange Requests (L2 Approval)": final approval —
     approving here automatically updates the two employees' shifts in the
     roster.
   - Everyone with access can open "Department Roster Grid" to see/filter
     the full department schedule.

## Data model (Firestore collections)

- `users/{uid}` — name, email, role, department
- `rosters/{id}` — department, month, year, status (`draft` → `submitted` →
  `approved`/`rejected`), createdBy
- `shifts/{id}` — rosterId, department, date, shiftType, employeeId,
  employeeName
- `exchangeRequests/{id}` — requester/target shift info, status
  (`pending_l1` → `pending_l2` → `approved`/`rejected_l1`/`rejected_l2`)

## Notes / simplifications (kept intentionally simple per request)

- Role is self-selected at signup for demo simplicity. In a real deployment,
  an Admin should assign roles instead.
- Dates are entered as free-text `YYYY-MM-DD` for simplicity; swap in
  `@react-native-community/datetimepicker` (already installed) for a native
  date picker if you want one later.
- Sprint 4 (ZKTeco biometric attendance sync) is not implemented.
