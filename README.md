# Lifted

A mobile-first productivity app with a hot air balloon theme.

## Features

- Task management with difficulty levels
- Real-time day/night cycle based on device time
- Parallax scrolling backgrounds
- Dynamic obstacle avoidance game
- Local data storage (no server required)

## Deployment to GitHub Pages

1. **Push your code to GitHub** (if not already done):

   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
   git push -u origin main
   ```

2. **Enable GitHub Pages**:

   - Go to your repository on GitHub
   - Click **Settings** → **Pages**
   - Under **Source**, select **Deploy from a branch**
   - Choose **main** (or **master**) branch
   - Select **/ (root)** folder
   - Click **Save**

3. **Access your app**:

   - Your app will be available at: `https://YOUR_USERNAME.github.io/YOUR_REPO_NAME/`
   - It may take a few minutes for the first deployment to complete

4. **Test on your phone**:
   - Open the GitHub Pages URL on your phone's browser
   - The app works offline after first load (service worker could be added later)

## Local Development

Simply open `index.html` in a browser or use a local server:

```bash
# Using Python
python -m http.server 8000

# Using Node.js (with http-server)
npx http-server
```

Then visit `http://localhost:8000`
