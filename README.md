# The Adventures of Decon Frosty

Noctis Guild Edition — unofficial, non-commercial World of Warcraft fan comics.

## Publish on GitHub Pages
Upload the contents of this folder to the repository root (not the outer folder or ZIP). In Settings → Pages, select Deploy from a branch, main, / (root), and Save. Wait for the deployment status in Actions to succeed.

## Add an episode
1. Upload the original JPEG to `images/comics/episode-13.jpeg` (use the next number).
2. Edit `episodes.js` and add a new row before the closing bracket, following the same format. Include a comma between rows. The latest episode and navigation are generated automatically.
3. Optional: upload a smaller WebP thumbnail to `images/thumbs/episode-13.webp`. The viewer uses the original if a thumbnail is missing.
4. Commit changes. GitHub Pages redeploys automatically.

To add or update a guildie, edit `characters.js` and upload a cropped image to `images/characters/`. Do not upload screenshots containing private account details. All files in this public repository are visible to anyone.

The comic reader supports direct episode links (e.g. `#episode-12`), previous/next, zoom, and fullscreen where supported. No backend or API keys needed.
