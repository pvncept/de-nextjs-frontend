
/** @type {import('next').NextConfig} */
const nextConfig = {
    // Old bookmark keeps working
    async redirects() {
        return [{ source: "/api-demo", destination: "/", permanent: false }];
    },

    // Allow access through your network IP
    allowedDevOrigins: ['172.28.18.36',
        '172.28.18.32',
        '172.28.18.151',
        '172.28.18.64',
        '172.28.18.111'
    ],

    // Configure Tailwind CSS v4 with Turbopack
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
