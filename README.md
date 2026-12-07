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

`flake.nix` exposes `packages.x86_64-linux.container`, a named Podman-loadable image tarball with the Next.js standalone server on port 3000. The source checkout must contain `flake.nix` and `flake.lock`. Run `nix build .#container` on disposable x86-64 Linux, then `podman load --input result` to test it; this does not activate anything. The Nix build uses the pinned Node 24 and `package-lock.json`; changing dependencies requires recalculating `npmDepsHash` in `flake.nix`. Next's former Google-hosted Inter download could not work in a network-isolated Nix build, so the app now uses the local system sans-serif font.

The existing Jenkins/GHCR release and the server's `strength-application` Quadlet still own the live container. **Do not enable a webhook deployment with the same container name until an operator deliberately retires that Quadlet, its CI deploy path and its existing Caddy loopback route.** For the new webhook system, configure the actual GitHub repository, `strength-application.devastion.com`, container port 3000 and an unused loopback `hostPort` in the IdeaPad `homelab.deployments` option; follow [the homelab onboarding guide](https://github.com/devastion/nix-config/blob/main/docs/ideapad-push-deploy.md) for the sops secret, webhook and Tunnel route. Set `tmpfses = [ "/app/.next/cache:rw,nosuid,nodev,noexec,size=64m,uid=1001,gid=1001,mode=0700" ];` on its new deployment entry to keep the Next.js cache writable without persisting it in the container overlay. The old Quadlet's read-only root, capability drop and resource limits are not automatically transferred by the generic webhook module; review hardening before cutover.

![Iphone 12 Pro Screenshot](screenshots/iphone_12_pro.png)
