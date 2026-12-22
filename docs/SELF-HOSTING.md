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

## 3. Domain registered at Squarespace: DNS steps

### For Option A (Cloudflare Workers): move the nameservers to Cloudflare

Workers custom domains need Cloudflare to run the domain's DNS. Squarespace cannot just point a record at the Worker.

In Cloudflare, first:

1. Add the domain (for example `samestack.io`) on the Free plan.
2. Check the DNS records Cloudflare imported. The email records must be there: `MX`, plus `TXT` for SPF, DKIM and DMARC. If any are missing, add them now, or `hello@samestack.io` stops receiving mail after the switch.
3. Note the 2 nameservers Cloudflare assigns, like `xxx.ns.cloudflare.com`. They are different for each account.

Then in Squarespace (Domains, the domain, DNS settings):

1. Turn DNSSEC off if it is on. If it stays on, the domain can stop loading after the switch.
2. Under **Domain nameservers**, choose **Use custom nameservers**.
3. Remove the Squarespace nameservers and enter the 2 Cloudflare ones.
4. Save. The switch usually takes a few hours and can take up to 48.

When Cloudflare shows the domain as "Active", add the `routes` from Option A to `wrangler.jsonc` and run `npx wrangler deploy`.

### For Option B (Netlify or Vercel): keep DNS at Squarespace

If the domain is connected to a Squarespace website, remove its existing `A` and `CNAME` records for `@` and `www` first. Then add the records the host shows. At the time of writing they are:

| Host | Type | Name | Value |
|---|---|---|---|
| Netlify | `A` | `@` | `75.2.60.5` |
| Netlify | `CNAME` | `www` | `<site>.netlify.app` |
| Vercel | `A` | `@` | `76.76.21.21` |
| Vercel | `CNAME` | `www` | `cname.vercel-dns.com` |

These values can change: use the ones in the host's dashboard if they differ.

## 4. After every change

Before deploying CSS or JS changes, bump the `?v=` number on the `<link>` and `<script>` tags in `dist/index.html`, so phones do not mix cached old files with new ones.

## Links the owner may want to check

- "Book now" buttons open the Google Calendar booking page (3 places in `dist/index.html`).
- Footer email: `hello@samestack.io`.
- Social links in the footer: Facebook, LinkedIn, X, Reddit.
