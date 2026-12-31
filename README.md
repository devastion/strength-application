# Strength Application

Simple web application to estimate your one rep max of a gym lift based on the lifted weight and repetitions done. Also there is option to calculate your powerlifting wilks score.

[**LIVE DEMO** - https://strength-application.devastion.com/](https://strength-application.devastion.com/)

The goal is to practice NextJS and see how it works. One **MAJOR** problem I found and didn't think of is that using `redux-persist` library blocks the initial render on the server side, because it neeeds the client's localstorage to load. Since database is kinda overkill for this project I decided to persist state in the localstorage that way.

Tech Stack:

- NextJS w/ TypeScript
- Redux / Redux Toolkit / Redux Persist
- Jest w/ React Testing Library
- RadixUI (shadcn) & TailwindCSS
- Cloudflare Workers

Roadmap:

- [x] Wilks Page
- [x] Switch from AWS to VPS, then to Cloudflare Workers
- [x] CI/CD Pipeline - Cloudflare builds every push and deploys `main` through its GitHub App.
- [x] History

## How to start the project

1. `git pull`
2. `npm install`
3. `npx husky install`
4. You can use `npm run commit` to commit with commitizen.

## Deployment

`npm run build` writes a static export to `out/`. Cloudflare serves it as an assets-only Worker, configured in `cloudflare.config.ts`; `public/_headers` sets security headers and long-lived caching for hashed assets. The build adds the hashes of inline scripts to its Content Security Policy.

The Cloudflare Workers & Pages GitHub App builds every push with `npm run verify` (types, lint, tests and build):

- `main` deploys to production.
- Every other branch is only checked. Preview URLs are disabled in `cloudflare.config.ts`.

The build settings are stored in Cloudflare, under the Worker's **Settings > Builds**. To check a deployment locally without uploading it:

```sh
npm run verify
npx cf deploy ./out --dry-run
```

Lift history is stored in the browser's localStorage for the site's hostname, so changing the hostname loses it.

![Iphone 12 Pro Screenshot](screenshots/iphone_12_pro.png)
