import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, type Plugin } from 'vite'
import { BRAND, BRAND_TOKEN } from './src/config/brand.ts'

// Brand values are editor-controlled constants: no `"`/`<` escaping needed while this
// naive string injection stands (add escaping only if values become user-editable).
const manifestJson = (): string =>
  JSON.stringify(
    {
      name: BRAND.name,
      short_name: BRAND.shortName,
      description: BRAND.tagline,
      start_url: '/',
      display: 'standalone',
      background_color: BRAND.themeColor,
      theme_color: BRAND.themeColor,
      icons: [
        { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
      ],
    },
    null,
    2,
  )

const brandPlugin = (): Plugin => ({
  name: 'brand',
  transformIndexHtml(html) {
    const meta = [
      `<meta name="description" content="${BRAND.tagline}">`,
      `<meta property="og:title" content="${BRAND.name}">`,
      `<meta property="og:site_name" content="${BRAND.name}">`,
      `<meta property="og:description" content="${BRAND.tagline}">`,
      `<meta name="theme-color" content="${BRAND.themeColor}" media="(prefers-color-scheme: light)">`,
      /* `#221318` matches `--color-page` in the `.dark` block of src/index.css. */
      `<meta name="theme-color" content="#221318" media="(prefers-color-scheme: dark)">`,
      `<link rel="manifest" href="/manifest.webmanifest">`,
    ].join('\n    ')
    return html
      .replace(BRAND_TOKEN, BRAND.name)
      .replace('</head>', `  ${meta}\n  </head>`)
  },
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'manifest.webmanifest', source: manifestJson() })
  },
  configureServer(server) {
    server.middlewares.use('/manifest.webmanifest', (_req, res) => {
      res.setHeader('Content-Type', 'application/manifest+json')
      res.end(manifestJson())
    })
  },
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), brandPlugin()],
})
