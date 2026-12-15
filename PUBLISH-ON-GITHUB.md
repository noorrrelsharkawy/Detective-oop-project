# Publish The Last Clue on GitHub Pages (about 5 minutes)

You only need a free GitHub account. You do not need to install anything.

## 1. Create the repository
1. Go to https://github.com and sign in (or sign up, it is free).
2. Click the **+** at the top right, then **New repository**.
3. Repository name: `the-last-clue` (any name works).
4. Choose **Public**. Leave everything else as it is. Click **Create repository**.

## 2. Upload the game
1. Unzip `TheLastClue-web.zip` on your computer.
2. On the new, empty repository page click the link **uploading an existing file**.
3. Open the unzipped folder and select EVERYTHING inside it
   (`index.html`, `js`, `assets`, `.github`, `README.md`, ...) and drag it all into the
   GitHub page. Wait until the upload bar finishes.
   - Can't see the `.github` folder? It starts with a dot, so your system may hide it.
     On Windows: File Explorer -> View -> Show -> Hidden items. On Mac: press
     Cmd + Shift + . in Finder. Then drag it in with the rest.
4. Click the green **Commit changes** button.

## 3. Turn on GitHub Pages (once)
1. In your repository click **Settings** (top row of tabs).
2. In the left menu click **Pages**.
3. Under **Build and deployment** -> **Source**, choose **GitHub Actions**.

## 4. Get your link
1. Click the **Actions** tab. A run called "Publish The Last Clue" starts by itself
   (if it already finished before step 3 and shows a red X, open it and click
   **Re-run all jobs**).
2. After about a minute it shows a green check mark.
3. Your game is at:

   `https://YOUR-USERNAME.github.io/the-last-clue/`

   (replace YOUR-USERNAME with your GitHub name and `the-last-clue` with the repository
   name you chose). You can also find it at Settings -> Pages. Send that link to anyone.

## Updating later
Upload the changed files the same way (Add file -> Upload files -> Commit changes).
The game re-publishes itself in about a minute.

## If something goes wrong
- **Blank page / 404:** wait one more minute and refresh. Check Settings -> Pages shows
  "Your site is live at ...".
- **Red X in Actions:** make sure Settings -> Pages -> Source is **GitHub Actions**, then
  re-run the job.
- **Can't upload the `.github` folder:** use the no-Actions way instead. Settings -> Pages ->
  Source: **Deploy from a branch**, Branch: **main**, Folder: **/ (root)**, Save.
  Same link, same result.
