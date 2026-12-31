# The Midnight Cabinet
*A Little New Year Gift for 2027*

A one-page interactive greeting: a closed curiosity cabinet, six curiosities that each hold a wish (visitors choose one to three), and a midnight finale showing the chosen wishes.

## Files
| File | What it does |
|---|---|
| `index.html` | The page and the illustrations (inline SVG) |
| `style.css` | Colours, layout, animation |
| `script.js` | Opening, wishes, sound, dust, finale |
| `README.md` | This guide |

No libraries, no build step, no accounts needed by visitors. Keep the files together in one folder.

## Open it on your computer
Unzip, then double-click `index.html`.

## Publish it free with GitHub Pages
1. Create a free account at https://github.com and confirm your email.
2. Click **+** (top right) → **New repository**.
3. Name it `midnight-cabinet`, choose **Public**, click **Create repository**.
4. On the new page, click the **uploading an existing file** link.
5. Drag in `index.html`, `style.css`, `script.js` and `README.md`. Drag the **files**, not the folder: `index.html` must sit at the top level. Click **Commit changes**.
6. Go to **Settings** → **Pages** (left menu).
7. Under **Build and deployment**, set Source to **Deploy from a branch**, Branch to **main**, folder **/ (root)**, then **Save**.
8. Wait a few minutes and refresh. Your link appears at the top:
   `https://YOUR-USERNAME.github.io/midnight-cabinet/`

Friends can open that link without any login. Test it in a private window before sharing.

**Note:** the repository and site are public, so don't add private information.

## If something looks wrong
- **404 page:** wait a few more minutes, and check that `index.html` is at the top level with that exact name.
- **No styling:** `style.css` and `script.js` must be next to `index.html`, names in lowercase.
- **Old version showing:** refresh again, or open in a private window.
- **No sound:** tap something first, check the button says "Sound on", and check the phone's silent switch and volume.

## Make it yours
- Wishes: the `CURIOS` list at the top of `script.js`.
- Signature and final message: search for `Yabibi` in `index.html` (also in the `<noscript>` line).
- Colours: the `:root` block at the top of `style.css`.
