# Sketch: Skip on the homepage (src/home/play.js)

Why: review rounds 1 and 2 each found a new bug in the same piece, `leap()` in `src/home/play.js` (state_lifecycle). Skip seeked
the film to its end and trusted it to get there. That failed while the film was broken, while a second copy was being fetched
(retry), and while the browser was slow to show the frame (`seeking` still true). Each patch added one more check.

New shape: Skip no longer touches the film's time. It does what a visit back from another page already does (`was`):

1. Skip pressed: `cutting`, the `cut` fade, and the film's last picture (`stills/last-*.webp`, `window.film.url.last`) is
   decoded, waiting at most 1.5 s.
2. The film is paused where it is and hidden (`.was .film`); its last picture stands in `.films` (`--last`).
3. `over`, then `was`, `me`, `rest`, `back` on `<html>`: the last words and the links at once (no letters, no fade of the old
   headline), the sound at its end (`snd.leap`), remembered for the session, and the live 3D built over the picture (`wake`).

States: `over` and `was` are written by `leap` and by a visit back (index.astro); `again()` (play once more) and `begin()`
clear `was`; `picture()` clears everything. A film error after Skip does nothing (`over`), and a retry already under way stops
at its `over` checks. A second press finds `cutting` or `over` and returns.

Gone: the `leapt` class (it was `was` under another name) and Skip's seek with its checks.
