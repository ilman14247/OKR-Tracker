# OKR 2026 Tracker, Core Supply

Live version of the OKR Tracker for Ilman, Liqwan and Roha. **Anyone with the link can see every score, result and remark. There is no password.** To edit, a person picks Ilman, Liqwan or Roha from the menu at the top right. Each person's changes appear on the others' screens within about 5 seconds. A screen left idle for 5 minutes checks once a minute, and catches up as soon as someone uses it.

The 5 objectives, KRAs, weights and scoring bands are the same as in the original tracker.

## Before you publish

This site holds staff performance data on Netlify, which stores it outside Malaysia by default. With no password, anyone who gets the link can read it and could also pick a name and change it. Get IT and Human Capital clearance before keying in real scores, and share the link only with people who should see it.

## Publish to Netlify

The site needs its server part to save data, so do not upload the `public` folder or `index.html` alone. Upload the whole folder.

**Option A, GitHub (recommended, same as the meeting room booking site)**

1. Put this folder in a **private** GitHub repository.
2. In Netlify, choose **Add new project**, then **Import an existing project**, and select the repository. Leave the build command empty.
3. Deploy. There are no settings to configure.

**Option B, from your computer (needs Node.js)**

```
npm install
npx netlify-cli login
npx netlify-cli deploy --prod
```

Choose "Create & configure a new project" when asked.

**Check after publishing:** open the site on two devices and pick a name on each, change a score on one, and see it appear on the other. Then use Reset.

## Good to know

- **Names are chosen, not checked.** Recent changes is a helpful record, not proof of who made a change.
- **Same field, same time.** The second person is asked to keep the other value or use theirs. Their own text stays in the box until they choose.
- **Offline.** Changes wait on that device and save when the connection is back.
- **Backup.** Open the menu at the top right and choose Download backup. Do this before year-end sign-off. It is a safety copy for a technical person to restore from, there is no button to load it back.
- **Reset** can be undone from Recent changes until new results are keyed in.

## Change a KRA, weight or scoring band

Edit `public/okr-data.mjs`, then publish again. Keep each KRA key (for example `slaA`) the same, because saved scores are filed under it.

## Preview on your own computer

```
npm install
npm run dev
```

Open http://localhost:8888. Preview data stays on your computer, separate from the live site.
