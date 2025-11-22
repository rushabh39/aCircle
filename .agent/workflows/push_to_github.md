---
description: Push the project to GitHub
---

# Push to GitHub

This workflow will help you push your code to a new GitHub repository.

## Prerequisites
- You must have a GitHub account.
- You must have `git` installed.

## Steps

1.  **Create a new repository on GitHub**
    -   Go to [github.com/new](https://github.com/new).
    -   Name your repository (e.g., `my-remotion-app`).
    -   Do **not** initialize with README, .gitignore, or License (we already have these).
    -   Click **Create repository**.

2.  **Push your code**
    -   Copy the URL of your new repository (e.g., `https://github.com/YOUR_USERNAME/my-remotion-app.git`).
    -   Run the following commands in your terminal (replace `YOUR_REPO_URL` with the URL you copied):

```bash
git remote add origin YOUR_REPO_URL
git branch -M main
git push -u origin main
```

> [!TIP]
> If you are not logged in to Git, it will prompt you for your GitHub credentials. You may need to use a Personal Access Token if you have 2FA enabled.
