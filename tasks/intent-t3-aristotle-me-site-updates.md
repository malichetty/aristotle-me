Job: ui change
Confirmed: 2026-12-23

## The homepage becomes the 3D page

Goal: `/` is one screen, the 3D page Aris picked ("layout 3"): Aristotle in marble comes apart, his brain and sunglasses fly over, and it is Aris.
Problem: the old homepage read like a resume and the new page only existed as a mockup.
Said to him as: "One screen, just this. Blog, Projects, About and Contact stay at their addresses, and your two client quotes move to About. You get a preview link for your phone first, then you merge."
Also his: the PDF signature project comes off the site.
Words, his pick on 2026-12-23: "Looking for / Aristotle?", then "You found / the other one.", then after the wink "I’m Aris. / Short for Aristotle.", which stays.
Sound, asked for on 2026-12-23: "can we have the sound on by default? And they can close it off if they want to", and a button "somewhere they can see it". Browsers block sound until a visitor presses something, so the statue waits 3 seconds for that press. He has seen this drawn and has not yet said yes to the exact behavior.
Letters, asked for on 2026-12-23: no shadow effect ("it makes it hard to read"), but solid 3D letters like the pink paper page he liked. On the red not a true white, so cream; on the blue black. The buttons are blocks in the same style.
Links, asked for on 2026-12-23: "instead of email and LinkedIn, we should have about, writing and whatever we want to have. Another one. Because about should have the email and LinkedIn." The third one is Work Wrapped, the builder's pick.
Credits, asked for on 2026-12-23: as small as it can be. The license needs it where visitors can reach it, so it stays as a tiny link to `/credits`.
Not doing: any change to the face, hair, shirt or motion; the words of his posts; Cloudflare settings.
Done check: `/` on the preview link shows the finished page on desktop, tablet and phone sizes; motion off, no JavaScript and a lost graphics card show the still picture; About, Writing and Work Wrapped work with their faces; the two quotes, the email address and LinkedIn are on About; the other pages carry the look (below); no test switches in the shipped code.

## The other pages, and faster loading

Asked for on 2026-12-23: "Get this thing done and make it faster to load on website for anyone. And get the other pages done too. The about page, reading page and work grab page done. I already pushed an update for work grab page, you already have it, so you can update it. [...] And I don't think we need to have this image of [Aris] on every page, I don't know, but I give you the full permission".
Goal: the homepage starts its film sooner on any connection and looks the same. About, Writing, Work Wrapped, Contact, a post's page and the not-found page get the homepage's look.
Settled earlier the same day: Writing shows his face looking at the word; posts are a plain list with bigger titles and no tag buttons; the Projects page comes off, and its address goes to About; the two client quotes drawn big under "What it’s like working with me", without stars (he saw it drawn); his photo on About stays; dark mode keeps working.
Not doing: the words of the posts, of About and of Work Wrapped; the apps the Projects page linked to; new pages.
Done check: every page in light and dark at phone, tablet and desktop sizes with nothing cut off or scrolling sideways; the Work Wrapped copy button, heart and cards, comments, share window and email copy work; `/projects` goes to About; the homepage's downloads and its time to the film are measured before and after.

## Colors and components

Asked for on 2026-12-23, with a picture of black text on Work Wrapped's orange: "is very hard to read. I think you really need to look into our design system and have a better colours for everything." And with a picture of the card arrows: "look into every fucking thing, every fucking components, colors, text colour, everything and try to see everything is good."
Goal: every text, button, arrow, dot, link, form box, badge, icon and line on every page is easy to read and belongs to one system, in light and dark.
Settled by the builder, under his "full permission": the orange holds only a huge cream headline, the logo and buttons. Work Wrapped's top and the end of Writing are blue. The card arrows are block buttons under the card, beside the dots.
Then, with a picture of the share window's buttons: "why these have this shade of red colour only over there? I mean, it looks like an AI slop for those pages." So orange is a whole field or nothing, buttons on plain pages are flat, and the share window has words in its buttons.
Not doing: the cards' own pictures and colors, the homepage's face, motion and words. The Astro update he asked for in the same message is its own job: it moves the hosting.
Done check: every text and background pair measured in light and dark with a stricter score than the usual formula (APCA); every part looked at in use, open and pressed; the visitor run passes.

## The menu

Asked for on 2026-12-23, with a picture of Work Wrapped on his iPhone: "Do we need the contact button as a menu when we have the about?", then "when a page is open, do you still think it's good to show that page over there?" and "I think we should have some kind of menu maybe for mobile, some kind of different way, instead of showing them right away on the screen".
Settled the same day: he saw two menus drawn on the real page and picked "A: whole screen".
What a person sees: a phone shows the logo and one Menu button. It opens a whole orange screen with Home, About, Writing and Work Wrapped, without the page you are on, and the dark mode switch at the bottom. Contact is out of the menu at every size. A computer keeps its buttons, the open page in cream.
Not doing: the homepage's own links.
Done check: every page at phone, tablet and desktop sizes with nothing cut off; the menu opens, closes, goes to each page and switches dark mode; it is shut after the back button; without JavaScript the links show.

## A short About, and no Contact page

Asked for on 2026-12-23: "instead of showing the email as a button right away, just have a copy email", the same thought for LinkedIn, X and GitHub, "you really need to do something with the about the picture", and "cut out the about section. It's too fucking long".
Settled the same day: he saw the new page beside the old one and picked "Yes, use it", and "Yes, send it to About" for the Contact page.
What a person sees: one blue screen with the 3D face he makes for "About", the headline, a few lines and four buttons, then the two client quotes. `/contact` goes to About.
Then: "make sure that we don't have any m dashes in our copy anywhere, anywhere." So About's sentences lose theirs, and no page, title, description or post has one.
And: "try to write the about section a little better. Don't have that fucking go-to-market sheet", with analytics, products and APIs in it. Written from his own projects; no client or work product is named.
Not doing: a live 3D face on About, because nothing may wait.
Done check: every size from 320 to 1920 with nothing cut off or overlapping; "Copy email" copies the address and says so; `/contact` lands on About; no photo of him is left on the site.

## About and Writing with more life, and a slim footer

Asked for on 2026-12-23: "Do we really need that face over everywhere?", then "they are looking a little bland somehow", with Writing "a little blunt" and About "too much of a AI s looks like a slop", and "do something about the readability and font size". On the footer: its background is too like About's, "or do we really need" it at all.
Settled the same day from drawings: "Homepage only" for the face, and "All of it, Writing orange" for the rest.
What a person sees: About has the same words, bigger and in two parts, one button with a handwritten "this one, for example", plain links to LinkedIn, X and GitHub, and quotes that open with their best line. Writing is the word across the whole width on orange, then big post titles with a handwritten "start here" on the first. The footer is one line: his name and four links.
This replaces the face and the four buttons in the section above.
Not doing: the words of About and of the posts.
Done check: every size from 320 to 1920, light and dark, with nothing cut off or overlapping; "Copy email" works on About and in the footer.

Then, on 2026-12-23: "include the UFC app instead of the giving directly API link because no one can know it". So About links the fighter quiz (ufc.aristotle.me), which names the API itself.

Then, with a picture of the two columns: "make UI UX and copy of this better". From drawings he picked "one flow", with "too much bunch of text". So About is one short text in big letters, the quiz on its own line, then one row: the button, a note that says why to write ("tell me what’s broken") and the three links. This replaces the two parts and the note above.

## White space

Asked for on 2026-12-23: "look into the white space thing and see if the UI is a little good in terms of white space, in terms of header and the next text below it, and the section spacing, the padding".
What a person sees: the headline starts at about the same height on About, Writing and the not-found page; Writing's "g" has room under it on the orange; a post's text lines up with the logo and the footer on a phone; a post's date sits closer to its description; Work Wrapped's navy part has the padding of the parts around it.
Not doing: the homepage, sizes of letters, words, colors.
Done check: the gaps between letters measured on five pages at four sizes, before and after.

## About on a phone, and the big words

He said, on 2026-12-23: "on desktop okay but on mobile it all looks like a bunch of text, anything we can do make testimonials look good?" and "can we do some kinda animation or something to this text and also writing text and any colors". From moving drawings he picked two blocks of color with one short line each, and "Yes, build it" for the headline that goes from a drawing to solid letters on About and Writing. He turned down the first quote line: AI can turn complex data into clear insights too, "we need to differentiate ourselves". The lines are still the clients' own words.

Then, about the text: "I also wanted to need to show you some personality of me." So it says "You can call me Aris", that he writes poems and songs in nature and watches UFC on weekends, and it asks "You watch UFC? Which fighter are you?" instead of "Try one".

## The homepage: words first, then the links

He said, on 2026-12-23: "looking for Aristotle? shouldn't start with buttons, it should come after i'm aris short for Aristotle and then button", "letters coming to screen one by one", and "once i wink, should i wear glasses or have them on my head?" From a moving drawing he kept the sunglasses on his head and took the links at about 10 seconds. On the letters: "everything should not have the same kind of animation", so each headline has its own, on Writing too.
Then, on 2026-12-24, about the pace: "even without that text show up on the screen, you already do the anatomy", and it goes so fast that "no one's gonna know what's gonna happen". Not too slow either, he added. So the first words land and hold before the film starts, and the film tells the same story in 12 seconds instead of 9. The links come at about 15 seconds for that reason, not 10.
Then he asked whether Work Wrapped belongs on the homepage and picked About and Writing only, from both drawn side by side. The menu of the other pages keeps all three.
Not doing: what happens in the film, the 3D, his face, the words themselves.

## Earlier in the same PR

Goal: take the "Currently building…" pill off the homepage. The new homepage replaces the whole hero, so this now holds by itself.
