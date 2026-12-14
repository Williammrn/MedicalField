import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({

    plugins: [react()],

    server: {

        host: '127.0.0.1',

        port: 5174,

        strictPort: true,

        proxy: {

            '/api/auth': {

                target: 'http://127.0.0.1:8081',

                changeOrigin: true,

                rewrite: path =>
                    path.replace(/^\/api\/auth/, '')
            },

            '/api/people': {

                target: 'http://127.0.0.1:8082',

                changeOrigin: true,

                rewrite: path =>
                    path.replace(/^\/api\/people/, '')
            },

            '/api/medical': {

                target: 'http://127.0.0.1:8083',

                changeOrigin: true,

                rewrite: path =>
                    path.replace(/^\/api\/medical/, '')
            }
        }
    }
})
