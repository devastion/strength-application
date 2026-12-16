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

The smoke test checks the runtime identity, a writable `/app/.next/cache` tmpfs, and `/api/healthcheck` on an isolated container with a read-only root. GitHub Actions only builds and tests. The trusted Jenkins `main` job requires the revision of `ci-deploy-container` that supports `--test-image`; it publishes the commit tag and promotes the digest to GHCR `latest` only after the IdeaPad reports readiness.

## Nix webhook release (opt-in)

`flake.nix` builds a Next.js static export and packages it in `packages.x86_64-linux.container`. The image serves the export with Caddy on port 8080 as UID/GID 1001; it has no Node server or writable cache. Node 24 and `package-lock.json` are used at build time only. When dependencies change, recalculate `npmDepsHash` in `flake.nix`.

Run `STRENGTH_STATIC_EXPORT=1 npm run build` to generate `out/` locally. On disposable x86-64 Linux, build the release image with `nix build --builders '' .#container`, load it with `podman load --input result`, and smoke-test it with a read-only root and no writable tmpfs:

```sh
podman run --rm --read-only --read-only-tmpfs=false --cap-drop=ALL \
  --security-opt=no-new-privileges -p 127.0.0.1:18082:8080 localhost/strength-application:latest
```

Check `/` and `/wilks` return 200 and a missing URL returns 404. In a browser, try both calculators and verify lift history survives reload. The webhook uses `/` for readiness; `/api/healthcheck` is for the legacy Node image, which the default build and Jenkins jobs still produce.

Keep the IdeaPad webhook deployment disabled until the legacy Quadlet, Jenkins publisher and Caddy route have been checked and the first delivery is scheduled. Keep the existing HTTPS hostname so browser-local history remains available.

![Iphone 12 Pro Screenshot](screenshots/iphone_12_pro.png)
