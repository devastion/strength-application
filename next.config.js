/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  // Ships untranspiled ES modules, which Jest can't load without this.
  transpilePackages: ["wilks"],
};

module.exports = nextConfig;
