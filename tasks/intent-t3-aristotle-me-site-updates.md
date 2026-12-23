Job: ui change
Confirmed: 2026-12-23

## The homepage becomes the 3D page

Goal: `/` is one screen, the 3D page Aris picked ("layout 3"): Aristotle in marble comes apart, his brain and sunglasses fly over, and it is Aris.
Problem: the old homepage read like a resume and the new page only existed as a mockup.
Said to him as: "One screen, just this. Blog, Projects, About and Contact stay at their addresses, and your two client quotes move to About. You get a preview link for your phone first, then you merge."
Also his: the PDF signature project comes off the site.
Not doing: any change to the face, hair, shirt, motion or words; the other pages; Cloudflare settings.
Done check: `/` on the preview link shows the finished page on desktop, tablet and phone sizes; motion off, no JavaScript and a lost graphics card show the still picture; Email, LinkedIn and Writing work with their faces; the two quotes are on About; Blog, Projects, Contact and the other pages are unchanged apart from the PDF project; no test switches in the shipped code.

## Earlier in the same PR

Goal: take the "Currently building…" pill off the homepage. The new homepage replaces the whole hero, so this now holds by itself.
