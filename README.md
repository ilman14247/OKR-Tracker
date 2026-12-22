# OKR 2026 Tracker, Supply Chain Department

Live performance tracker for three units, on one link.

| Unit | People |
|---|---|
| Core Supply | Ilman, Liqwan, Roha |
| Operational Support | Khalil, Nazneen, Norazni, Kamarudin |
| Strategic Projects | Faizah, Faris, Fazlin |

- **Section A, KRAs, 70%:** KRA points / 100 x 70%. Each unit keeps its own KRAs, weights and scoring bands.
- **Section B, Competencies, 30%:** 10 competencies at Level 1 to 5, total / 50 x 30%. Each person rates themselves.
- **Overall rating:** from 81 Outstanding / Excellent, from 61 Exceed Requirements, from 41 Meets Job Requirements, from 21 Does Not Meet Job Requirements, below 21 Unacceptable Performance. It appears once everything is scored.

## Who can see what

- Each unit has its own password, and only sees and changes its own people.
- The management password opens all units, view only.
- Within a unit, people choose their own name before editing. Names are chosen, not checked, so Recent changes is a helpful record, not proof of who made a change.

## Before you publish

- **Keep the GitHub repository private.** The files in `src/units` hold the starting scores of Operational Support and Strategic Projects.
- Staff performance data will sit on Netlify, outside Malaysia by default. Get IT and Human Capital clearance first.

## Set the passwords in Netlify

Open the project, then **Project configuration**, **Environment variables**, and add four. Each needs at least 10 characters, and all four should be different.

| Name | Opens |
|---|---|
| `PASSWORD_CORE_SUPPLY` | Core Supply |
| `PASSWORD_OPERATIONAL_SUPPORT` | Operational Support |
| `PASSWORD_STRATEGIC_PROJECTS` | Strategic Projects |
| `PASSWORD_MANAGEMENT` | All units, view only |

Until a password is set, that unit stays locked. After adding or changing one, use **Deploys**, **Trigger deploy**. Changing a password signs out that unit only. Do this when someone leaves.

## Update the site you already have (GitHub)

1. Ask everyone to close the tracker on all their devices. Set the four passwords (above).
2. In your repository, choose **Add file**, **Upload files**. Drag in everything inside this folder, and commit. Files with the same name are replaced.
3. Netlify publishes by itself. **Sign in to Core Supply first** and check that your scores are there. They are copied from the earlier version on that first visit. Then check the other units.
4. **Delete the older deploys** in Netlify under **Deploys**. The first version had no password, so its old deploy links may still show the Core Supply scores saved before this update.

Scores already keyed in for Core Supply stay. Use the same Netlify project, because a new one starts empty.

## New site

Put everything inside this folder in a **private** GitHub repository. In Netlify choose **Add new project**, **Import an existing project**, select it, and leave the build command empty. Then set the passwords and trigger a deploy.

## Good to know

- Changes show on other screens within about 5 seconds. A screen left idle for 5 minutes checks once a minute.
- If two people change the same box, the second person chooses which version to keep.
- Offline changes wait on that device and save when the connection is back.
- A recorded report keeps the KRAs, weights and scores as they were that day.
- Reset clears both sections for one person. It can be undone from Recent changes until new results are keyed in.
- Download backup (top right menu) saves one unit's data. It is a safety copy for a technical person to restore from, there is no button to load it back.
- The starting scores in `src/units` are used only until a unit saves its first change. After that, editing them has no effect.

## Change a KRA, weight, scoring band or person

Edit the unit's file in `src/units`, then upload it again. Keep each KRA key and person id the same, because saved scores are filed under them.

## Preview on your own computer

`npm install`, then `npm run dev`, and open http://localhost:8888. Preview passwords are `preview-core`, `preview-operational`, `preview-strategic` and `preview-management`. Preview data is separate from the live site.
