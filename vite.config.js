import { defineConfig } from 'vite'
import { fileURLToPath, URL } from 'node:url'
import { existsSync, readFileSync } from 'node:fs'

const fromRoot = (p) => fileURLToPath(new URL(p, import.meta.url))

/* Content Security Policy for the built site. Keep in sync with worker/index.js. */
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  // 'unsafe-inline' covers the small inline style attributes (bar widths, chart heights).
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-src 'none'",
].join('; ')

/* `_headers` file for static hosts that read it (Netlify, Cloudflare Pages). frame-ancestors is header-only. */
const HEADERS_FILE = [
  '/*',
  `  Content-Security-Policy: ${CONTENT_SECURITY_POLICY}; frame-ancestors 'none'`,
  '  X-Content-Type-Options: nosniff',
  '  X-Frame-Options: DENY',
  '  Referrer-Policy: strict-origin-when-cross-origin',
  '  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  '  Cross-Origin-Opener-Policy: same-origin',
  '  Strict-Transport-Security: max-age=31536000; includeSubDomains',
  '',
].join('\n')

/**
 * CreatorFlow is written as plain HTML, CSS and classic JavaScript so the
 * source bundle works by double-clicking index.html (no build step needed).
 * This small plugin keeps the classic scripts as separate files in dist/
 * and points both HTML pages at them.
 */
function classicScriptsPlugin() {
  const scripts = ['config.js', 'landing.js', 'app.js']
  let outDir = 'dist'
  return {
    name: 'creatorflow-classic-scripts',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir
    },
    generateBundle() {
      for (const file of scripts) {
        this.emitFile({
          type: 'asset',
          fileName: file,
          source: readFileSync(fromRoot('./' + file), 'utf8'),
        })
      }
      this.emitFile({ type: 'asset', fileName: '_headers', source: HEADERS_FILE })
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const page = ctx.filename || ctx.path || 'index.html'
        const refs = typeof page === 'string' && page.includes('app.html')
          ? ['config.js', 'app.js']
          : ['config.js', 'landing.js']
        // Remove any rewritten/bundled script tags and add clean classic ones.
        let out = html.replace(/<script\b[^>]*\bsrc="[^"]*"[^>]*><\/script>\s*/gi, '')
        const tags = refs.map((f) => `<script src="./${f}" defer></script>`).join('\n    ')
        out = out.replace('</body>', `    ${tags}\n  </body>`)
        // CSP is added to the built pages only, so the source bundle still works from file://.
        const csp = `<meta http-equiv="Content-Security-Policy" content="${CONTENT_SECURITY_POLICY}" />`
        out = out.replace('</head>', `    ${csp}\n  </head>`)
        return out
      },
    },
    closeBundle() {
      if (process.env.CREATORFLOW_VERBOSE) console.log('classic scripts copied to', outDir)
    },
  }
}

export default defineConfig({
  plugins: [classicScriptsPlugin()],
  build: {
    rollupOptions: {
      input: {
        main: fromRoot('./index.html'),
        app: fromRoot('./app.html'),
      },
    },
  },
})
