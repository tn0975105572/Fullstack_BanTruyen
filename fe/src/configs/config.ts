

const config = {
    NODE_ENV: process.env.NEXT_PUBLIC_NODE_ENV || 'development',
    API_URL_DEV: process.env.NEXT_PUBLIC_API_URL_DEV || 'http://localhost:3000/api',
    API_URL_PROD: process.env.NEXT_PUBLIC_API_URL_PROD || 'https://api.example.com',
}

export default config;