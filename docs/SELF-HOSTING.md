# Hosting SameStack on your own domain

The site is plain static files in `dist/`. There is no build step and no server code. Any static host works.

## 1. Point the site at your domain (do this first, whatever host you pick)

In `dist/index.html`, line 5, replace every `https://samestack.denzelescoto30.workers.dev/` with your domain, for example `https://samestack.io/`. These are the canonical URL and the link-preview image (`og.jpg`) used by Google, LinkedIn, X and Slack.

## 2. Pick a host

### Option A: Cloudflare Workers (the current setup, free tier is enough)

Requires: a Cloudflare account, Node.js 18+, and your domain's DNS on Cloudflare (add the domain in the Cloudflare dashboard and switch the nameservers at your registrar).

1. In the project folder, log in: `npx wrangler login`
2. Add your domain to `wrangler.jsonc`:
   ```jsonc
   { "name": "samestack", "compatibility_date": "2026-12-01", "assets": { "directory": "./dist" },
     "routes": [ { "pattern": "samestack.io", "custom_domain": true },
                 { "pattern": "www.samestack.io", "custom_domain": true } ] }
   ```
3. Deploy: `npx wrangler deploy`

Cloudflare creates the DNS records and the HTTPS certificate. Alternative to step 2: dashboard, Workers & Pages, `samestack`, Settings, Domains & Routes, Add, Custom domain.

### Option B: Netlify, Vercel or Cloudflare Pages

Upload or drag the `dist/` folder as the site root (no build command, publish directory `dist`). Then add your domain in the host's Domains settings and create the DNS records it shows you at your registrar. HTTPS is automatic.

### Option C: Your own server (nginx)

Copy `dist/` to the server, for example `/var/www/samestack`, then:

```nginx
server {
  server_name samestack.io www.samestack.io;
  root /var/www/samestack;
  index index.html;
}
```

Point an `A` record for `samestack.io` and `www` at the server's IP. Add HTTPS with `sudo certbot --nginx -d samestack.io -d www.samestack.io`.

## 3. After every change

Before deploying CSS or JS changes, bump the `?v=` number on the `<link>` and `<script>` tags in `dist/index.html`, so phones do not mix cached old files with new ones.

## Links the owner may want to check

- "Book now" buttons open the Google Calendar booking page (3 places in `dist/index.html`).
- Footer email: `hello@samestack.io`.
- Social links in the footer: Facebook, LinkedIn, X, Reddit.
