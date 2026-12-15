import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import react from '@vitejs/plugin-react'


export default defineConfig({
  server: {
    host: true,
  },
  plugins: [react(),
  VitePWA(
    {
      registerType: "autoUpdate",
      devOptions: {
        enabled: false,
      },
      manifest: {
        name: 'NCR-Fun',
        short_name: 'NCR-Fun',
        description: 'NCR-Fun',
        theme_color: '#ffffff',
        icons: [
          {
            "src": '/pwa-192x192.png',
            "sizes": '192x192',
            "type": 'image/png',
            "purpose": "any"
          },
          {
            "src": '/pwa-512x512.png',
            "sizes": '512x512',
            "type": 'image/png',
            "purpose": "any"
          },
          {
            "src": '/pwa-maskable-192x192.png',
            "sizes": '192x192',
            "type": 'image/png',
            "purpose": "maskable"
          },
          {
            "src": '/pwa-maskable-512x512.png',
            "sizes": '512x512',
            "type": 'image/png',
            "purpose": "maskable"
          }
        ]
      }
    }


  )
  ],
  base: process.env.VITE_BASE_PATH || '/',
})



