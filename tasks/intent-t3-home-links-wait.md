# The homepage's links wait for the end of the film, every time

Job: bug fix

Aris, 2026-12-24: when someone has seen the opening and refreshes or plays it again, "even if it shows the old Aristotle skull thing, it still shows the about and writing information over there". The links were let through at once for whoever had seen them in the same visit. Now they come after "I'm Aris. Short for Aristotle." whenever the film plays.

His correction, the same day: "once the user opened the page and went to some other page in the website and came back to the same page, then it's okay to show my face with my name and the links". So coming back from another page shows the end at once, without the film. A first visit, a refresh and the sound button play it.

Repro: `PLAYWRIGHT=<path>/playwright/index.mjs node tasks/repro-home-links.mjs <address>` (on the built site)

Not doing: the keyboard still brings the links at any time, and so does a film that is stuck.
