{
  description = "Reproducible strength-application release image";
  inputs.nixpkgs.url = "github:NixOS/nixpkgs/7dcdd87373d72e7a2173e4db02e20d3d7f495cfd";

  outputs =
    { nixpkgs, ... }:
    let
      system = "x86_64-linux";
      pkgs = import nixpkgs { inherit system; };
      caddyConfig = pkgs.writeTextDir "etc/caddy/Caddyfile" ''
        {
          admin off
          persist_config off
        }
        :8080 {
          root * /srv
          encode zstd gzip
          try_files {path} {path}.html {path}/index.html
          file_server {
            disable_canonical_uris
          }
          @hashed path /_next/static/*
          header @hashed Cache-Control "public, max-age=31536000, immutable"
          handle_errors 404 {
            rewrite * /404.html
            file_server
          }
        }
      '';
      app = pkgs.buildNpmPackage {
        pname = "strength-application";
        version = "0.1.0";
        src = ./.;
        nodejs = pkgs.nodejs_24;
        npmDepsHash = "sha256-2dcS47GCMhPC8Jdd9Ud/giZYnWt+d/p5gXHnsYGfRK4=";
        # wilks ships compiled JS; its preinstall fetches an unpinned package-manager check.
        npmRebuildFlags = [ "--ignore-scripts" ];
        env = {
          NEXT_TELEMETRY_DISABLED = "1";
          STRENGTH_STATIC_EXPORT = "1";
        };
        installPhase = ''
          runHook preInstall
          test -s out/index.html
          test -s out/wilks.html
          test -s out/404.html
          mkdir -p "$out/srv"
          cp -R out/. "$out/srv/"
          runHook postInstall
        '';
      };
    in
    {
      packages.${system} = {
        inherit app;
        container = pkgs.dockerTools.buildImage {
          name = "localhost/strength-application";
          tag = "latest";
          copyToRoot = pkgs.buildEnv {
            name = "strength-application-root";
            paths = [
              app
              pkgs.caddy
              caddyConfig
            ];
            pathsToLink = [
              "/srv"
              "/bin"
              "/etc"
            ];
          };
          config = {
            User = "1001:1001";
            Cmd = [
              "/bin/caddy"
              "run"
              "--config"
              "/etc/caddy/Caddyfile"
            ];
            ExposedPorts."8080/tcp" = { };
          };
        };
        default = app;
      };
    };
}
