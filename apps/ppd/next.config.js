//@ts-check

const { composePlugins, withNx } = require('@nx/next');

/**
 * @type {import('@nx/next/plugins/with-nx').WithNxOptions}
 **/
const nextConfig = {
  nx: {
    // Set this to true if you would like to use SVGR
    // See: https://github.com/gregberge/svgr
    svgr: false,
  },
  reactStrictMode: true,
  swcMinify: true, // replaces "minify"
  productionBrowserSourceMaps: false, // keeps your config
  optimizeFonts: false, // keeps your config
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'wtx101702-prod.s3.us-east-1.amazonaws.com',
        pathname: '/public/**',
      },
    ],
  },
  webpack: (config, { isServer }) => {
    // Prevent ws optional native deps from breaking the build
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        bufferutil: false,
        'utf-8-validate': false,
      };
    }
    return config;
  },
};

const plugins = [
  // Add more Next.js plugins to this list if needed.
  withNx,
];

module.exports = composePlugins(...plugins)(nextConfig);
