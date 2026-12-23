# Strength Application

Simple web application to estimate your one rep max of a gym lift based on the lifted weight and repetitions done. Also there is option to calculate your powerlifting wilks score.

[**LIVE DEMO** - https://strength-application.devastion.com/](https://strength-application.devastion.com/)

The goal is to practice NextJS and see how it works. One **MAJOR** problem I found and didn't think of is that using `redux-persist` library blocks the initial render on the server side, because it neeeds the client's localstorage to load. Since database is kinda overkill for this project I decided to persist state in the localstorage that way.

Tech Stack:

- NextJS w/ TypeScript
- Redux / Redux Toolkit / Redux Persist
- Jest w/ React Testing Library
- RadixUI (shadcn) & TailwindCSS
- Jenkins

Roadmap:

- [x] Wilks Page
- [x] Switch from AWS to VPS
- [x] CI/CD Pipeline - using VPS with jenkins container and action to trigger the pipeline. AWS is quiet expensive for my hobby projects and moved everything on my own VPS.
- [x] History

## How to start the project

1. `git pull`
2. `npm install`
3. `npx husky install`
4. You can use `npm run commit` to commit with commitizen.

## Release image

The production Dockerfile pins the Node 24 LTS base by manifest digest and runs Next.js as `nextjs` (UID/GID 1001). When updating the base, verify the official `library/node` digest and build and test the candidate before release. On a disposable Linux host:

```sh
docker build -f dockerfiles/prod.dockerfile -t strength-ci .
bash scripts/test-image docker strength-ci
```

The smoke test checks the runtime identity, a writable `/app/.next/cache` tmpfs, and `/api/healthcheck` on an isolated container with a read-only root. The legacy Docker GitHub Actions workflow only builds and tests. The Jenkins `Deploy` stage is disabled in this repository; Jenkins must load that revision before the old Node-image deployment stops.

## Nix static image (IdeaPad polling)

`flake.nix` builds a Next.js static export and packages it in `packages.x86_64-linux.container`. The image serves the export with Caddy on port 8080 as UID/GID 1001; it has no Node server or writable cache. Node 24 and `package-lock.json` are used at build time only. When dependencies change, recalculate `npmDepsHash` in `flake.nix`.

The `Verify and publish Nix container` workflow builds and smoke-tests pull requests, then publishes tested `main` images as `ghcr.io/devastion/strength-application-static:<commit>` and `:production`. The IdeaPad polls the `production` tag; no inbound webhook is used. After the first successful push, change this GHCR package's visibility to **Public** so the host can pull it without registry credentials. GitHub Actions needs the repository's `packages: write` permission.

Run `STRENGTH_STATIC_EXPORT=1 npm run build` to generate `out/` locally. On disposable x86-64 Linux, build the image with `nix build --builders '' .#container`, load it with `podman load --input result`, and run the same read-only route check used by Actions:

```sh
bash scripts/test-static-image podman localhost/strength-application:latest 18082 / /wilks
```

The check verifies UID/GID 1001, read-only startup, `/` and `/wilks` responses, and a 404 for a missing route. In a browser, try both calculators and verify lift history survives reload. The old Node image's GHCR `latest` tag and `/api/healthcheck` are unrelated to the static image polled by IdeaPad. Keep the existing HTTPS hostname so browser-local history remains available.

![Iphone 12 Pro Screenshot](screenshots/iphone_12_pro.png)
