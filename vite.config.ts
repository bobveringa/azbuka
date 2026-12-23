import react from '@vitejs/plugin-react'
import basicSsl from '@vitejs/plugin-basic-ssl'
import { defineConfig } from 'vite'

// `npm run phone` serves over plain HTTP on your local network.
// `npm run phone:https` serves over HTTPS instead, which phones need for the
// microphone (pronunciation practice) to work.
export default defineConfig(({ mode }) => {
  const network = mode === 'phone' || mode === 'phone-https'
  return {
    plugins: [react(), ...(mode === 'phone-https' ? [basicSsl()] : [])],
    base: './',
    server: { port: 8765, strictPort: true, host: network ? true : undefined },
    preview: { host: true },
  }
})
