/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "**.s3.amazonaws.com" },
      // Local backend for development
      { protocol: "http", hostname: "localhost" },
    ],
  },
};

module.exports = nextConfig;
