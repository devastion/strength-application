{
  description = "Reproducible strength-application release image";
  inputs.nixpkgs.url = "github:NixOS/nixpkgs/7dcdd87373d72e7a2173e4db02e20d3d7f495cfd";

  outputs =
    { nixpkgs, ... }:
    let
      system = "x86_64-linux";
      pkgs = import nixpkgs { inherit system; };
      app = pkgs.buildNpmPackage {
        pname = "strength-application";
        version = "0.1.0";
        src = ./.;
        nodejs = pkgs.nodejs_24;
        npmDepsHash = "sha256-2dcS47GCMhPC8Jdd9Ud/giZYnWt+d/p5gXHnsYGfRK4=";
        env.NEXT_TELEMETRY_DISABLED = "1";
        installPhase = ''
          runHook preInstall
          mkdir -p "$out/app/.next"
          cp -R .next/standalone/. "$out/app/"
          cp -R .next/static "$out/app/.next/static"
          cp -R public "$out/app/public"
          mkdir -p "$out/app/.next/cache"
          chmod 1777 "$out/app/.next/cache"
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
              pkgs.nodejs_24
            ];
            pathsToLink = [
              "/app"
              "/bin"
            ];
          };
          config = {
            WorkingDir = "/app";
            User = "1001:1001";
            Env = [
              "NODE_ENV=production"
              "NEXT_TELEMETRY_DISABLED=1"
              "HOSTNAME=0.0.0.0"
              "PORT=3000"
            ];
            Cmd = [
              "/bin/node"
              "server.js"
            ];
            ExposedPorts."3000/tcp" = { };
          };
        };
        default = app;
      };
    };
}
