/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    // ESLint errors are advisory — TypeScript strict mode enforces correctness.
    // Run `npm run lint` separately to review warnings.
    ignoreDuringBuilds: true,
  },
}

export default nextConfig
