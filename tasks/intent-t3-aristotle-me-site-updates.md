Job: ui change
Confirmed: 2026-12-23

## The homepage becomes the 3D page

Goal: `/` is one screen, the 3D page Aris picked ("layout 3"): Aristotle in marble comes apart, his brain and sunglasses fly over, and it is Aris.
Problem: the old homepage read like a resume and the new page only existed as a mockup.
Said to him as: "One screen, just this. Blog, Projects, About and Contact stay at their addresses, and your two client quotes move to About. You get a preview link for your phone first, then you merge."
Also his: the PDF signature project comes off the site.
Words, his pick on 2026-12-23: "Looking for / Aristotle?", then "You found / the other one.", then 3 seconds after the wink "I’m Aris. / Short for Aristotle.", which stays.
Sound, asked for on 2026-12-23: "can we have the sound on by default? And they can close it off if they want to", and a button "somewhere they can see it". Browsers block sound until a visitor presses something, so the statue waits 3 seconds for that press. He has seen this drawn and has not yet said yes to the exact behavior.
Letters, asked for on 2026-12-23: no shadow effect ("it makes it hard to read"), but solid 3D letters like the pink paper page he liked. On the red not a true white, so cream; on the blue black. The buttons are blocks in the same style.
Links, asked for on 2026-12-23: "instead of email and LinkedIn, we should have about, writing and whatever we want to have. Another one. Because about should have the email and LinkedIn." The third one is Work Wrapped, the builder's pick.
Credits, asked for on 2026-12-23: as small as it can be. The license needs it where visitors can reach it, so it stays as a tiny link to `/credits`.
Not doing: any change to the face, hair, shirt or motion; the other pages; Cloudflare settings.
Done check: `/` on the preview link shows the finished page on desktop, tablet and phone sizes; motion off, no JavaScript and a lost graphics card show the still picture; About, Writing and Work Wrapped work with their faces; the two quotes, the email address and LinkedIn are on About; Blog, Projects, Contact and the other pages are unchanged apart from the PDF project; no test switches in the shipped code.

## Earlier in the same PR

Goal: take the "Currently building…" pill off the homepage. The new homepage replaces the whole hero, so this now holds by itself.
