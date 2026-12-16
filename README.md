# ReWear — Sustainable Fashion Exchange

**Course:** Electronic Business Development (BINF 503) · Winter 2026  
**Instructor:** Dr. Shaimaa Masry  
**Teaching Assistant:** Mr. Ahmed

ReWear is a sustainable fashion exchange platform. Members can list pre-loved clothing, discover items, save favourites, organize collections, request swaps, complete exchanges and collect destinations in a digital Fashion Passport.

## Team

| Name | Student ID | Tutorial group | GitHub username |
|---|---:|---|---|
| Rawan Elshimey | 22002528 | T03 | rawanelshimey-svg |
| Habiba Mostafa | 22002476 | T04 | habibaelkabany13-cmyk |
| Amina Hashad | 22002461 | T04 | hashadamina |
| Halla Maged | 22002479 | T03 | hallamaged20 |
| Ahmed Tamer | 22002455 | T03 | ahmedtamerali06 |

## Main features

- **Accounts and profiles:** registration, login, profile editing and public member profiles.
- **Clothing listings:** create, edit, delete, browse, search and filter clothing.
- **Category-specific sizing:** clothing sizes, EU shoe sizes and accessory size options are handled separately.
- **Wardrobe controls:** view personal clothing, manage visibility and handle items involved in active swap requests.
- **Wishlist and collections:** save items and organize them into custom collections.
- **Discovery:** preference-based recommendations, swipe feed, interests and matches.
- **Swap requests:** send, edit and cancel requests.
- **Exchanges:** view incoming, active and completed exchanges; accept or reject requests; confirm an exchange destination; complete an exchange.
- **Reviews:** submit and view reviews associated with exchanges.
- **In-app notifications:** notifications for swap and exchange activity, with unread and read states. The interface refreshes notifications while a member is signed in; browser/OS push notifications are not included.
- **Fashion Passport:** an interactive passport for 27 Egyptian governorates and 8 special destinations. Completed exchanges can unlock stamps. Members can add or remove a passport photograph.
- **English and Arabic:** bilingual interface and clothing-description translation. The translation service uses Cloudflare AI with Mistral as the primary model and M2M100 as a fallback.

### Current demo content

The Virtual Closet includes frontend-only sample items to demonstrate the wardrobe layout. These demo items are illustrative and are **not** saved as user listings in MongoDB.

`frontend/src/wardrobe-items.json` is a reference catalogue of 45 sample clothing/accessory records, including descriptions, sizes and image metadata. It is not imported by the running application. Its sample sizes and conditions are illustrative, not verified garment labels.

The local wardrobe images are kept in `frontend/public/images/wardrobe/`. The `test-listings` images are retained because older test records may still refer to those image paths.

### Future scope

Real-time messaging, delivery/shipping coordination and environmental-impact tracking are not implemented in the current source.

## Project structure

```text
ReWear/
├── backend/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── services/
│   ├── utils/
│   ├── db.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   ├── index.html
│   └── package.json
├── docs/
├── .gitignore
├── README.md
└── PATCH_NOTES.md
```

## Requirements

- Node.js **22.12 or newer** (or Node.js 20.19 or newer).
- npm.
- A MongoDB database/Atlas connection string.
- Cloudflare account credentials if Arabic/English description translation is required.

## Run locally

Open two VS Code terminals: one for the backend and one for the frontend.

### 1. Configure and start the backend

From the project root:

```powershell
cd backend
Copy-Item .env.example .env
npm ci
npm run dev
```

Fill in the values in `backend/.env` before starting the server:

| Variable | Required | Purpose |
|---|---|---|
| `MONGODB_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Secret used to sign and verify login tokens |
| `CLOUDFLARE_ACCOUNT_ID` | For translation | Cloudflare account ID used by the translation service |
| `CLOUDFLARE_API_TOKEN` | For translation | Cloudflare API token used by the translation service |
| `PORT` | No | Backend port; defaults to `3000` |

The backend health endpoint is `http://localhost:3000/api/health`.

### 2. Configure and start the frontend

In a second terminal, from the project root:

```powershell
cd frontend
Copy-Item .env.example .env.local
npm ci
npm run dev
```

`VITE_API_URL` defaults to `http://localhost:3000/api`. Change it in `frontend/.env.local` only if your backend uses a different address.

Open the local URL printed by Vite (normally `http://localhost:5173`).

### 3. Create a production frontend build

From `frontend/`:

```bash
npm run build
```

The production files are written to `frontend/dist/`. The generated `dist/` folder is not required in the source submission because it can be rebuilt.

## Backend routes overview

| API prefix | Main purpose |
|---|---|
| `/api/auth` | Registration and login |
| `/api/profile` | Personal and public profiles |
| `/api/clothing` | Clothing listings, search, wardrobe and visibility |
| `/api/swaps` | Swap requests, swipe feed, interests and matches |
| `/api/exchanges` | Incoming, active and completed exchanges |
| `/api/reviews` | Reviews |
| `/api/wishlist` | Saved clothing |
| `/api/collections` | Custom collections |
| `/api/preferences` | User preferences and recommendations |
| `/api/notifications` | In-app notifications |
| `/api/passport` | Personal Fashion Passport and photograph |
| `/api/translate` | English/Arabic translation |

## Database models

The backend contains models for `User`, `Clothing`, `SwapRequest`, `Wishlist`, `Collection`, `Preference`, `Match`, `SwipeAction`, `Notification`, `Passport` and `Review`.

## Important maintenance note

`backend/scripts/recoverCompletedSwaps.js` is a data-recovery utility, not part of normal server startup. Running it without `--apply` performs a dry run. The `--apply` option changes database records; only use it deliberately, after making a database backup and reviewing the dry-run output.

## Security and submission notes

- Never commit `backend/.env` or `frontend/.env.local`.
- The `.env.example` files contain placeholders only.
- Do not include `node_modules/`, `dist/`, `.git/`, local ZIP backups or real credentials in the submission archive.
- Do not run maintenance/recovery scripts against a live database unless the team has agreed and a backup exists.

## Use-case ownership

| Member | Use case |
|---|---|
| Halla Maged | Registration and login |
| Habiba Mostafa | Clothing listing management |
| Ahmed Tamer | Wishlist and personalized clothing discovery |
| Amina Hashad | Swap request management |
| Rawan Elshimey | Exchange management and reviews |
