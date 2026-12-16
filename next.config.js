/** @type {import('next').NextConfig} */
const nextConfig = {
  output: process.env.STRENGTH_STATIC_EXPORT === "1" ? "export" : "standalone",
};

module.exports = nextConfig;
