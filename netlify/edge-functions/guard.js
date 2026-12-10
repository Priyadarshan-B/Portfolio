// Netlify Edge Function: blocks automated site cloners / scrapers / hotlinking.
// Runs before every request. Real browsers and search / link-preview bots pass.

const GOOD_BOTS = /(googlebot|bingbot|duckduckbot|slurp|baiduspider|yandex|applebot(?!-extended)|facebookexternalhit|twitterbot|linkedinbot|whatsapp|telegrambot|slackbot|discordbot|netlify)/i

const BAD_UA = new RegExp(
  [
    'headlesschrome', 'phantomjs', 'puppeteer', 'playwright', 'selenium', 'webdriver', 'cypress', 'splash', 'chrome-lighthouse-clone',
    'httrack', 'webcopier', 'websitecopier', 'sitesucker', 'teleport', 'offline explorer', 'webzip', 'webreaper', 'blackwidow', 'cyotek', 'wget', 'curl', 'libwww', 'lwp', 'aria2',
    'python-requests', 'python-urllib', 'aiohttp', 'httpx', 'scrapy', 'go-http-client', 'java/', 'okhttp', 'node-fetch', 'axios', 'undici', 'got ', 'got/', 'apache-httpclient', 'restsharp', 'php/', 'guzzle', 'mechanize', 'colly',
    'gptbot', 'chatgpt-user', 'oai-searchbot', 'claudebot', 'claude-web', 'anthropic-ai', 'ccbot', 'google-extended', 'perplexitybot', 'bytespider', 'amazonbot', 'applebot-extended', 'meta-externalagent', 'cohere-ai', 'diffbot', 'imagesiftbot', 'omgili', 'firecrawl', 'jina', 'crawl4ai', 'apify', 'scrapingbee', 'brightdata', 'zyte', 'browserless',
  ].join('|'),
  'i',
)

const deny = (status = 403) =>
  new Response('Forbidden', { status, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, noai' } })

// tiny per-instance rate limiter (best effort; use Netlify/Cloudflare WAF for hard limits)
const hits = new Map()
const WINDOW = 10_000
const MAX = 120
function limited(ip) {
  const now = Date.now()
  const rec = hits.get(ip)
  if (!rec || now - rec.t > WINDOW) { hits.set(ip, { t: now, n: 1 }); if (hits.size > 5000) hits.clear(); return false }
  rec.n++
  return rec.n > MAX
}

export default async (request, context) => {
  const url = new URL(request.url)
  const ua = request.headers.get('user-agent') || ''
  const h = request.headers

  if (url.pathname === '/robots.txt' || url.pathname === '/favicon.svg') return context.next()
  if (GOOD_BOTS.test(ua)) return context.next()

  if (!ua || ua.length < 20 || BAD_UA.test(ua)) return deny()

  // every real browser sends fetch-metadata headers; scripted clients usually do not
  const dest = h.get('sec-fetch-dest')
  const mode = h.get('sec-fetch-mode')
  if (!dest || !mode) return deny()

  // hotlinking: assets/media may only be requested by this site itself
  const isAsset = /^\/(assets|images|sounds)\//.test(url.pathname) || /\.(js|css|mp3|pdf|svg|png|jpe?g|webp|woff2?)$/i.test(url.pathname)
  const site = h.get('sec-fetch-site')
  if (isAsset && site === 'cross-site') return deny()
  if (isAsset && dest === 'document' && site !== 'none' && site !== 'same-origin') return deny()

  // browsers fetching raw bundles by typing the URL is fine; only block obvious mirroring via fetch/XHR from other origins
  if (mode === 'cors' && site === 'cross-site') return deny()

  const ip = context.ip || h.get('x-nf-client-connection-ip') || 'x'
  if (limited(ip)) return deny(429)

  return context.next()
}

export const config = { path: '/*', excludedPath: ['/robots.txt'] }
