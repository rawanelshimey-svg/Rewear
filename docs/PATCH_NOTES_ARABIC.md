# ReWear Arabic exchange display fix

This small patch updates only:
- `frontend/src/Exchanges.jsx`
- `frontend/src/App.css`

Changes:
- Translate saved category values in Arabic exchange cards (e.g. Shoes -> أحذية, Accessories -> إكسسوارات).
- Translate condition values (e.g. Like New -> كالجديدة).
- Translate accessory sizes (e.g. One Size -> مقاس واحد, Adjustable -> قابل للتعديل).
- Keep EU shoe sizes and Latin clothing sizes readable using bidirectional text isolation.
- Keep each Arabic label and its value in the correct order in RTL layouts.

User-entered item descriptions (such as "glasses" or "blue shoes") are intentionally left as entered by the user; they are not machine-translated.

No backend files, `.env` files, dependencies, uploads, or database data are included or changed.
