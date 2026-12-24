/** @type {import('next').NextConfig} */
const nextConfig = {
  // The browser calls /api on this site and Next.js forwards it to the server.
  // The login cookie then belongs to one site, so it works on every browser
  // even though the client and server are deployed on different domains.
  async rewrites() {
    const server = process.env.API_URL || "http://localhost:5000";
    return [{ source: "/api/:path*", destination: `${server}/api/:path*` }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
