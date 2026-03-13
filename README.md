# Fitness Rewired Website

Multi-page fitness website with:
- Home, Philosophy, Programs, Transformations, Founders, Membership, Insights, Contact
- Firebase login/signup UI
- Product cart flow
- Stripe payment-link hooks

## Local run
Open `index.html` in a browser.

## Configure secrets
1. Add Firebase credentials in `firebase-config.js`.
2. Add Stripe payment links in `stripe-config.js`.

## Publish as public GitHub repo
Run from this folder:

```powershell
git remote add origin https://github.com/<your-username>/fitness-rewired-site.git
git push -u origin main
```

If the repo does not exist yet, create it first on GitHub as **Public** with the name `fitness-rewired-site`.

## Deploy to Vercel
```powershell
npx vercel login
npx vercel deploy -y
```

For production deploy:
```powershell
npx vercel deploy --prod -y
```
