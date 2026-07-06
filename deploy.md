# CivicLens AI: Vercel Deployment Guide
> **Deploying the Decision Intelligence Platform in Under 2 Minutes**

CivicLens AI is structured as a zero-dependency static application, making it highly secure, extremely fast, and free to deploy on Vercel.

---

## 🚀 Option 1: Deploy with Vercel Git Integration (Recommended)

This is the easiest way to deploy and ensures automatic updates whenever you push code changes.

1.  **Initialize a Git repository and push to GitHub/GitLab/Bitbucket:**
    ```bash
    git init
    git add .
    git commit -m "Initial commit of CivicLens AI"
    # Push to your remote repository
    ```
2.  **Log in to Vercel:**
    Go to [vercel.com](https://vercel.com) and log in to your account.
3.  **Import Project:**
    * Click **Add New** -> **Project**.
    * Select your GitHub repository from the list.
4.  **Configure Project Settings:**
    * **Framework Preset:** Leave as *Other* (Vercel automatically detects the static HTML structure).
    * **Build and Output Settings:** Do not touch (leave blank).
    * **Environment Variables:** No backend environment variables are required! CivicLens securely reads your Gemini API Key directly from client-side `localStorage`, protecting your API limits and secret keys from exposure.
5.  **Click Deploy!**
    Your site will be live at a custom subdomain (e.g., `civiclens-ai.vercel.app`) in seconds.

---

## ⚡ Option 2: Deploy with Vercel CLI (Command Line)

If you have Node.js/npm installed on a deployment machine:

1.  **Install Vercel CLI globally:**
    ```bash
    npm i -g vercel
    ```
2.  **Login & Deploy:**
    From the root of your project directory (`c:\Users\yathi\OneDrive\Documents\Antigravity`), run:
    ```bash
    vercel
    ```
3.  **Follow the prompt options:**
    * Set up and deploy: **Y**
    * Scope/Project Name: Accept default (`civiclens-ai`)
    * Directory: `./`
    * Output: Confirm settings and press Enter.
4.  **Promote to Production:**
    ```bash
    vercel --prod
    ```

---

## 🛡️ Production Optimizations in `vercel.json`

We have pre-configured [vercel.json](file:///c:/Users/yathi/OneDrive/Documents/Antigravity/vercel.json) to handle production-grade optimizations out-of-the-box:
*   **Security Headers:** Implements HTTP Strict Transport Security, Content-Type sniffing prevention (`nosniff`), XSS protection, and iframe denial (`DENY`) to block clickjacking.
*   **Asset Caching:** Configures long-lived immutable cache-control headers (`max-age=31536000`) for static files (`styles.css`, `app.js`, `map.js`, `data.js`) to speed up subsequent visits.
*   **Clean URLs:** Normalizes URLs to remove extensions (e.g., handles clean path routing).
