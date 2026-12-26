# The GitHub links were dead

Job: bug fix

Aris, 2026-12-26: "we got to fix the issues that you are sharing regarding the broken GitHub link and also some of the links that we need to fix".

His GitHub account is `malichetty` now. The site still linked to the old name, which opens GitHub's "not found" page.
Repro: `node tasks/repro-dead-links.mjs`
Not doing: new copy or design. That comes in its own PR once he has picked it.
Done check: the repro finds no dead link, and no link on the site uses the old account names.
