# A/L STUDY OS

**Tagline:** Build Consistency. Earn Your Z-Score.

A responsive, static A/L study planner for Combined Mathematics, Physics and ICT. The app uses Firebase Authentication and Cloud Firestore for private, device-synchronised progress.

## 1. Project files

- `index.html` - application shell
- `style.css` - responsive dark academic command-centre interface
- `app.js` - UI, initial study plan, local fallback and Firebase integration
- `firebase-config.js` - supplied Firebase Web App configuration
- `firestore.rules` - user-specific security rules

## 2. Firebase setup

1. Open Firebase Console and select project `eventspherehub-f13ae`.
2. Open **Authentication > Sign-in method**.
3. Enable **Google** and select a support email.
4. Open **Authentication > Settings > Authorized domains**.
5. Add `localhost` for local testing.
6. Add the Netlify domain after deployment, for example `your-site.netlify.app`.
7. Open **Firestore Database** and create a database.
8. Use **Production mode**.
9. Open **Rules**, replace the rules with the contents of `firestore.rules`, and publish.

The app uses this private structure:

```text
users/{uid}/
  profile/
  dailyProgress/{date}
  customTasks/{taskId}
  dailyNotes/{dateOrSubject}
  testResults/{testId}
  mistakes/{mistakeId}
  settings/main
```

## 3. Run locally

The source uses ES modules, so open it through a local web server rather than double-clicking `index.html`.

```powershell
cd C:\Users\WERAG\OneDrive\Desktop\StudyOS\al-study-planner
python -m http.server 8080
```

Then visit `http://localhost:8080`.

Alternative Node.js command:

```powershell
npx serve .
```

## 4. Google sign-in

Google sign-in opens through a popup. Browser popup blockers can prevent it, so allow popups for the site when prompted. The project must have the current domain in **Authentication > Settings > Authorized domains**.

Persistent login is enabled through Firebase's browser-local persistence.

## 5. Netlify deployment

1. Create a ZIP containing `index.html`, `style.css`, `app.js`, `firebase-config.js`, and `firestore.rules`.
2. Sign in to Netlify.
3. Open **Add new project > Deploy manually**.
4. Drag the project folder or ZIP into the deployment area.
5. Netlify does not need a build command or publish directory for this static project.
6. Use the generated Netlify domain in Firebase **Authorized domains**.

The app is not deployed until Netlify reports a successful deployment.

For continuous deployment, connect a Git repository and set:

- Build command: none
- Publish directory: `.`

## 6. Feature checklist

- Google authentication and sign-out
- Persistent login sessions
- Private cloud-saved Firestore records
- December 3-31 initial study calendar
- Custom task add, edit and delete
- Task completion tracking
- Task-specific focus timer whose duration comes from the matching timetable study block
- Timer deadline persists across app navigation and browser restarts; signed-in sessions sync to Firestore
- Daily notes and subject notes
- Subject and overall progress
- Editable timetable JSON
- Test marks and percentage calculations
- Mistake records and resolved status
- JSON data export
- Mobile-responsive layout

## 7. Testing checklist

1. Open locally and confirm the dashboard loads.
2. Navigate through every section.
3. Add, complete, edit and delete a custom task.
4. Refresh the browser and confirm completion and custom tasks remain.
5. Start a task focus timer, navigate to another section, then return and confirm the countdown continued.
6. Refresh or reopen the browser and confirm the timer resumes from its saved deadline.
7. Pause, resume and stop a timer.
8. Sign in with Google.
9. Repeat task, timer, test, mistake and note actions.
10. Refresh and confirm Firestore data synchronises.
11. Sign out and refresh.
12. Sign in again and confirm data remains.
13. Test at a 360 px mobile viewport and a desktop viewport.
14. Confirm an unauthenticated user cannot read or write personal records.
15. Test on the Netlify domain after adding it to Firebase authorised domains.

## Focus timer

Use the **▶** button beside any task to start its focus session. The session length is taken from that subject's independent-study allocation in the selected day's timetable; you can choose among multiple allocated blocks, but cannot enter a custom duration. The top bar shows the remaining time on every section. Navigating to another page does not pause it; the saved end time means it continues through refreshes and browser restarts. Pause/resume or end the session from the top bar. When signed in, the timer is stored under `users/{uid}/settings/activeTimer` so it can sync to that account on other devices.

## 8. Troubleshooting

### Popup blocked or no sign-in response

Allow popups for the site. Confirm the Google provider is enabled and the domain is authorised.

### Firebase permissions error

Publish `firestore.rules`, confirm the user is signed in, and verify the data paths begin under `users/{their-uid}`.

### Auth domain not authorised

In Firebase Authentication settings, add the exact Netlify domain or `localhost`.

### Page shows as blank

Serve the folder with an HTTP server. ES modules will not load reliably from a direct `file://` URL.

### Data is only in local mode

Sign in with Google. The app retains local data, but authenticated users synchronise through Firestore.

### Timetable did not save

The timetable editor requires valid JSON and must include both `Monday` and `Sunday`.
