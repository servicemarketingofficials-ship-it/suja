/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export naar de map "out"
  output: 'export',

  eslint: {
    ignoreDuringBuilds: true,
  },

  typescript: {
    ignoreBuildErrors: false,
  },

  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
      };
    }

    config.watchOptions = {
      ...config.watchOptions,
      ignored: ['**/supabase/functions/**', '**/node_modules/**'],
    };

    return config;
  },

  images: {
    unoptimized: true, // je laat dit staan voor static export
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'yfkvkwtzvwprcdhsxegl.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
};

module.exports = nextConfig;
