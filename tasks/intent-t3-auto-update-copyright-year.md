# The year in the footer

Job: bug fix
Caught by: tasks/repro-footer-year.mjs
Repro: `node tasks/repro-footer-year.mjs <address of the built site>`

Aris, 2027-01-02, pasting "© 2026 Aristotle Malichetty" from the live site: make the year the current one, automatically.
The footer took the year when the site was built, so it stayed on 2026 until the next push. The check opens every page in the sitemap with a later year on the clock.
