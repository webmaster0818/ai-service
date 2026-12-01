// ビルド後に out/ へ sitemap.xml / robots.txt / オープンデータを書き出す。
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const OUT = path.join(ROOT, 'out')
const ORIGIN = 'https://to-x-ai.com'
const all = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'service-facts.json'), 'utf-8'))
// ⚠️ 領域一覧をここに二重で持つと、増やしたときに sitemap から漏れる
//    （2026-09-23に8領域足したとき、実際に8本漏れた）。lib/data.ts から読む。
const CATS = [...fs.readFileSync(path.join(ROOT, 'lib', 'data.ts'), 'utf-8')
  .matchAll(/\{\s*slug:\s*'([a-z0-9-]+)',\s*label:/g)].map((m) => m[1])
if (CATS.length < 6) throw new Error('lib/data.ts から領域を読めませんでした')
// 実際に会社が1社もいない領域はページが生成されないので、sitemapにも入れない
const has = (c) => all.some((x) => (x.categories || []).includes(c))

// lib/data.ts の slugOf と同じ規則（汎用サブドメインを飛ばす）。ずれると sitemap から漏れる
const GENERIC = new Set(['www', 'about', 'corp', 'corporate', 'company', 'info', 'jp', 'hp', 'home', 'web', 'site'])
const slugOf = (c) => { try { const l = new URL(c.officialUrl).hostname.toLowerCase().split('.'); while (l.length > 2 && GENERIC.has(l[0])) l.shift(); return l[0] } catch { return c.name } }
// 2026-12-01 書き写しページ点検で noindex にした会社ページは sitemap に入れない（data/company-noindex.json）
const NOINDEX = new Set(JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'company-noindex.json'), 'utf-8')).slugs)
const urls = ['/', '/data/', ...CATS.filter(has).map(c => `/category/${c}/`), ...all.map(c => `/company/${slugOf(c)}/`).filter(u => !NOINDEX.has(u.split('/')[2]))]
const today = all.map(c => c.checkedAt).sort().pop()
// 記事は前付けの updated（無ければ published）を lastmod にする。draft: true は出さない（lib/articles.ts と同じ規則）
const ADIR = path.join(ROOT, 'content', 'articles')
const arts = fs.existsSync(ADIR) ? fs.readdirSync(ADIR).filter(f => f.endsWith('.md')).map(f => {
  const head = fs.readFileSync(path.join(ADIR, f), 'utf-8').split('\n---\n')[0]
  const get = k => (head.match(new RegExp(`^${k}:\\s*(.*)$`, 'm')) || [])[1]?.trim()
  return { url: `/articles/${f.replace(/\.md$/, '')}/`, lastmod: get('updated') || get('published'), draft: get('draft') === 'true' }
}).filter(a => !a.draft) : []
// 会社・領域ページは全ページ一律の today にしない（1社足すたびに全ページの lastmod が動いてしまう）。
// 会社＝その会社の確認日（事業内容の答えを足した会社はその確認日も見る）、領域＝所属する会社の確認日の最大。
const SUMMARY = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'company-summary.json'), 'utf-8'))
const newest = (dates) => dates.filter(Boolean).sort().pop()
const pageLastmod = new Map([
  ...all.map(c => [`/company/${slugOf(c)}/`, newest([c.checkedAt, SUMMARY[slugOf(c)]?.checkedAt])]),
  ...CATS.filter(has).map(cat => [`/category/${cat}/`, newest(all.filter(c => (c.categories || []).includes(cat)).map(c => c.checkedAt))]),
])
const lastmodOf = u => arts.find(a => a.url === u)?.lastmod || pageLastmod.get(u) || today
if (arts.length) urls.push('/articles/', ...arts.map(a => a.url))

fs.writeFileSync(path.join(OUT, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls.map(u => `<url><loc>${ORIGIN}${u}</loc><lastmod>${u === '/articles/' ? arts.map(a => a.lastmod).sort().pop() : lastmodOf(u)}</lastmod></url>`).join('\n') + `\n</urlset>\n`)
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`)

const odir = path.join(OUT, 'opendata'); fs.mkdirSync(odir, { recursive: true })
fs.writeFileSync(path.join(odir, 'ai-service-facts.json'),
  JSON.stringify({ license: 'CC BY 4.0', note: '公式サイトで確認できた事実のみを掲載しています。未確認の項目は null です。', companies: all }, null, 1))
const cols = ['name','officialUrl','categories','priceDisclosed','priceNote','casesDisclosed','casesCount','pagesChecked','checkedAt']
const esc = v => v === undefined || v === null ? '' : Array.isArray(v) ? `"${v.join('|')}"`
  : /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g,'""')}"` : String(v)
fs.writeFileSync(path.join(odir, 'ai-service-facts.csv'),
  cols.join(',') + '\n' + all.map(c => cols.map(k => esc(c[k])).join(',')).join('\n') + '\n')

console.log(`sitemap ${urls.length} URL / opendata ${all.length}社 を out/ に書き出しました`)

// 404 は not-found.tsx に metadata を書いても App Router では効かない（ルートlayoutの
// 既定タイトルのまま＝トップと重複する）。noindex なので実害は無いが監査で毎回出るので直す。
for (const f of ['404.html', '404/index.html']) {
  const fp = path.join(OUT, f)
  if (!fs.existsSync(fp)) continue
  fs.writeFileSync(fp, fs.readFileSync(fp, 'utf8')
    .replace(/<title>[^<]*<\/title>/, '<title>ページが見つかりません｜AIサービス比較ナビ</title>'))
}
