# The homepage's links wait for the end of the film, every time

Job: bug fix

Aris, 2026-12-24: when someone has seen the opening and refreshes or plays it again, "even if it shows the old Aristotle skull thing, it still shows the about and writing information over there". The links were let through at once for whoever had seen them in the same visit. Now they come after "I'm Aris. Short for Aristotle." whenever the film plays.

Repro: `PLAYWRIGHT=<path>/playwright/index.mjs node tasks/repro-home-links.mjs <address>` (on the built site)

Not doing: the keyboard still brings the links at any time, and so does a film that is stuck.
