/** @type {import('next').NextConfig} */
const backend = (process.env.BACKEND_URL || "").replace(/\/+$/, "");

module.exports = {
  reactStrictMode: true,
  // In production the browser talks to /api on the frontend's own domain and Next forwards it
  // to the backend. That keeps the refresh cookie first-party (it would be blocked across
  // two separate vercel.app domains). Only active when BACKEND_URL is set.
  async rewrites() {
    return backend ? [{ source: "/api/:path*", destination: `${backend}/api/:path*` }] : [];
  },
};
