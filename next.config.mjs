/** @type {import('next').NextConfig} */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  // Only the rules that can't break anything: no framing, no plugins, no
  // <base> hijacking, forms post to this site only. Script rules would need
  // nonces for Next's and Google Analytics' inline scripts.
  {
    key: "Content-Security-Policy",
    value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'",
  },
];

const nextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  // The contact form page is gone; old links land on the home page's
  // contact block (email) instead of a 404. Not permanent, so browsers
  // don't cache it if a /contact page ever comes back.
  async redirects() {
    return [{ source: "/contact", destination: "/#contact", permanent: false }];
  },
  images: {
    qualities: [70, 75],
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "raoufrezouali.com",
        port: "",
        pathname: "/images/**",
      },
    ],
  },
};

export default nextConfig;
