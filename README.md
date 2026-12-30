# WellSpring Pharmacy - Nova

Modern animated pharmacy website variation.

## Run

Open index.html in a browser, or serve this directory with:

    python3 -m http.server 8000

Visit http://localhost:8000. No build step or npm installation is needed.

## Source

- index.html: pharmacy public profile, medicine stock and owner demo
- style.css: foundation and responsive layout
- nova.css: new visual design and reduced-motion-aware animations
- app.js: original stock features (search, filters, CSV, editor, weekly snapshot)
- nova.js: homepage search, live stock summary controls, scroll progress and reveals
- assets/: generated illustrative pharmacy imagery and counter QR

Click "Stock manager demo" in the footer to add, edit, remove, import or publish
sample stock and toggle hospital mode. Changes are stored in browser localStorage
only; they do not persist across visitors.

## Production

Replace fictional credentials, contact information and illustrative photographer/
pharmacist imagery with genuine information and a consented pharmacist photo.
Implement secure admin authentication, a shared database, backups and publication
logs before first commercial deployment. Verify the current UP FSDA directive
and any local Drug Inspector requirements. This demo is not compliance certification.

The current QR links to the private demonstration:
https://wellspring-pharmacy-nova.leaflessbud128.chatgpt.site
Replace the assets/counter-qr.png and the posterUrl text with the actual public
pharmacy website URL before distributing a real counter poster.
