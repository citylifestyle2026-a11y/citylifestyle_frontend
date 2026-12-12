# City Lifestyle: dynamic event messages and pass design + Let's Run removed

## 1. Kevi rite lagavvu
1. `backend/` ane `frontend/src/` ni files potana project par **same path** par copy karo (overwrite).
2. Niche ni files **delete** karo.
3. Backend `.env` mathi aa keys kadhi nakho (have vapratā nathi):
   `LETS_RUN_*` (**`LETS_RUN_MONGO_URI` rehva do**, Contact Book sync mate), `CHATBOX_LETS_RUN_*`, `CHATBOX_RUN_REMINDER_*`.
4. Backend restart karo. Database ma migration nathi joitu (navi fields optional chhe).

### Backend delete
- `services/runRegistration.service.js`
- `models/runRegistration.model.js`
- `utils/letsRunConfig.js`
- `routes/publicLetsRun.routes.js`
- `routes/publicRunRegistration.routes.js`
- `routes/runRegistration.routes.js`

### Frontend delete (`src/` ni andar)
- `src/services/runRegistrationMock.js`
- `src/services/letsRunService.js`
- `src/services/runRegistrationService.js`
- `src/assets/images/run/social-gathering.png`
- `src/assets/images/run/city-lifestyle-white.png`
- `src/assets/images/run/lets-run-black.png`
- `src/assets/images/run/bg-desktop.jpg`
- `src/assets/images/run/bg-mobile.jpg`
- `src/assets/images/run/lets-run-white.png`
- `src/assets/CSS/RunTicket.css`
- `src/assets/CSS/RunReportPage.css`
- `src/assets/CSS/PublicLetsRun.css`
- `src/assets/CSS/RunRegistration.css`
- `src/Pages/PublicRunRegister.jsx`
- `src/Pages/RunRegistration.jsx`
- `src/Pages/PublicLetsRun.jsx`
- `src/Pages/RunReportPage.jsx`
- `src/Components/RunTicket.jsx`
- `src/Components/RunReport.jsx`
- `src/Components/RunRegistrationModal.jsx`
- `assets/images/run/` (puru folder)

## 2. Have navo event kevi rite banavvo (code change nahi)
Create / Edit Event ma 2 tab:
- **Tab 1** Event details (jem hatu tem).
- **Tab 2** Messages & pass design:
  - WhatsApp templates (name, language, variables): Registration, Invitation/pass, Reminder (Yes/No), Invitation card message.
  - Images: Pass background (desktop/mobile), Pass logo, Yes/No page logo.

Badhu **optional**. Blank = juno `.env` template / default design, etle juna events bandh nahi thay.

### Variables
`{{1}}, {{2}}...` ni order comma thi lakho, jem ke `name, title, date, time, passLink`.
Allowed: name, title, edition, date, longDate, time, venue, venueName, address, mapLink, dressCode,
passLink, invitationId, bookingNumber, guests, invitedBy. Typo hoy to save vakhte j error aavse.

Blank variables nu default order (juna jevu j):
- Invitation: name, title, name, guests, date, time, venueName, dressCode, invitationId, passLink, mapLink
- Reminder: name, title, longDate, time, venueName
- Registration (event template): name, title, invitedBy
- Invitation card: name

## 3. Dhyan ma rakhvani vato
- Registration message ane Invitation card message **active (default) event** ni setting vape chhe (dashboard na "Active Event" jevo j rule), karan ke form fill / bulk card send vakhte event select nathi hoto.
- Invitation card nu design Invite Cards page thi j upload thase (jem hatu), faqt tena sathe jatu message dynamic chhe. Event template = image-header (card) template.
- Registration-link (juno `registration_link` mode) ni template `.env` ma j rahi.
- Contact Book ane Let's Run contact sync (`letsRunContactSync`, `letsRunDb`, `member.*`) touch nathi karya.
- `utils/runEvent.js` rakhyu chhe, etle DB ma juna "Let's Run" title vala events lists/dashboard ma dekhai nahi. Event page ma dekhase, tya thi delete kari sakso.
- Juna `RunRegistration` collection no data DB ma j chhe (delete nathi karyo).

## 4. Verify karyu
- Backend: badha modules load thay chhe (error nathi).
- Blank variables hoy tyare Invitation ane Reminder ni body juna fixed arrays jevi j chhe (compare test pass).
- Frontend: badhi JSX files parse thay chhe ane imports resolve thay chhe. Full `vite build` tamara project par chalavjo.
