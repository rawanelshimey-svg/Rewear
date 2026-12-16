# ReWear source update

This archive contains the updated `frontend` and `backend` source folders.

## Changes included

### Fashion Passport
- Removed the separate certificate-style stamp illustration from the exchange celebration.
- The celebration now offers **Show my passport**.
- That button opens the user's real interactive passport.
- The passport opens directly to the spread containing the selected destination.
- The new stamp is animated directly on the real passport page, then remains visible as a collected stamp.
- Completed exchange cards also have a **Show my passport** button so either participant can open their own passport later.

### Passport stamp awarding
- Exchange completion now uses the existing `passportService`.
- Special destinations award both the selected destination stamp and its associated governorate stamp.
- The completion response returns the newly unlocked stamps for the currently logged-in participant.

### In-app notifications
- Added a MongoDB Notification model and authenticated API.
- Added notifications for:
  - New swap requests.
  - Accepted swap requests.
  - Rejected swap requests.
  - The other participant confirming an exchange destination.
  - Completed exchanges and passport updates.
- Added a notification bell, unread count, notification list, mark-as-read, and mark-all-as-read.
- The frontend refreshes the notification list every 15 seconds while the user is signed in.

### Category-specific sizes
- Clothes: XS, S, M, L, XL, XXL.
- Shoes: EU 35 through EU 46.
- Accessories: One Size, Adjustable, Custom, Not Applicable.
- The size options change with the selected category.
- Backend create/update validation rejects incompatible category-size combinations.
- Existing listings with older size values can still be edited without changing their size; changing their category or size triggers validation.

## Validation performed

- Backend JavaScript syntax checks passed.
- Frontend JSX/JavaScript syntax checks passed for all 35 source files.
- Local frontend import paths were checked and resolve.
- Category/size validation utility was tested for clothing, shoes, and accessories.

A full Vite production build could not be run in this environment because npm dependency installation timed out. Run `npm run build` on your computer after extracting the archive.

## Apply the update

1. Make a backup copy of your current ReWear folder.
2. Extract this archive into the existing ReWear project folder, allowing it to replace the `frontend` and `backend` source files.
3. Keep your existing `backend/.env` file. It is not included in this archive.
4. Keep your existing `node_modules` folders if present.
5. Start the backend from `ReWear/backend` with `npm run dev`.
6. Start the frontend from `ReWear/frontend` with `npm run dev`.

This archive intentionally excludes `.env` files, `node_modules`, `.git`, `dist`, uploads, and nested source archives.

Notifications in this update are in-app notifications. They refresh while the user is signed in; browser/OS push notifications when the site is closed are not included.


## Arabic exchange display

- Exchange cards translate saved category values, condition values and accessory size labels in Arabic.
- EU shoe sizes and Latin clothing sizes remain readable in right-to-left layouts.
- User-entered item descriptions remain as entered; they are not automatically translated in exchange cards.


## Explore, search and Swipe to Swap follow-up

- Explore and Swipe to Swap now hide listings with a missing photo, and remove a listing from the public discovery view if its photo fails to load. This does not delete the listing or change the owner's wardrobe record. Owners can still see the item in their wardrobe and replace its photo.
- Search now matches the description, saved English/Arabic descriptions, category, size, style, condition and listing owner's name.
- Category links from the desktop and mobile Explore menus now apply the selected category to the clothing catalogue through the URL query parameter. Tapping the search field again reopens its category list even if the field is already focused.
- Swipe to Swap includes all eligible member listings, not only recent uploads. Older records where `availability` was not previously stored are treated as available unless the value is explicitly `false`.
- Swipe to Swap prioritizes items the member has not swiped on yet, then cycles through eligible previously seen items. Items involved in active swaps, private offers, the current member's own listings, and listings without a photo are excluded. Broken-photo IDs are skipped for the remainder of the current browsing session.
- The empty-state message now explains that there are no other eligible listings to discover, rather than implying only new uploads are shown.

### Follow-up validation

- `node --check` passed for all backend JavaScript files.
- TypeScript's JSX parser successfully transpiled the modified `Clothing.jsx` and `SwipeToSwap.jsx` files with no syntax diagnostics.
- A fresh Vite build could not be run in this review container because npm dependency installation timed out and the dependencies were not available in the local npm cache. Run `npm run build` in `frontend/` after extracting this archive.
