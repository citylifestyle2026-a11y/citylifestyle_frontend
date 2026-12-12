CITY LIFESTYLE - CONTACT BOOK ALSO SHOWS LET'S RUN CONTACTS

backend/   -> copy over citylifestyle_backend (same paths)
frontend/  -> copy over the city lifestyle frontend (same paths, inside src/)

Old files that changed : backend  models/member.model.js, services/member.service.js,
                                  controllers/member.controller.js, routes/member.routes.js, package.json
                         frontend src/Pages/MemberList.jsx, src/services/memberService.js,
                                  src/assets/CSS/MemberList.css, src/assets/CSS/MultiSelect.css
New files              : the rest

1) City Lifestyle backend .env - add the Let's Run database address:
       LETS_RUN_MONGO_URI=mongodb+srv://user:pass@cluster/<lets-run-db-name>
   (without it everything works as before, only the Let's Run part is off)

2) Restart the backend, then run ONCE:
       npm run members:sync-lets-run

Also keep the Let's Run zip (lets_run_contact_book.zip) updated: its Contact Book now copies only
real City Lifestyle contacts, so the two systems never loop.
