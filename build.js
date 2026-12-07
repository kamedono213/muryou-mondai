// 無料の練習ページ(資格・検定の問題 15問)を作る。GitHub Pages(kamedono213/muryou-mondai)で公開。
// 問題は BOOTH の問題集と同じデータ(全問 出典照合ずみ)から15問をぬき出す。実行: node build.js → docs/
const fs = require('fs'), path = require('path');
const ANABA = 'D:/onze.ltd/businesses/booth/anaba';
const TENMON = 'C:/Users/user/Desktop/自作ゲーム/3_大型・制作中/TenmonDrill/app/data/questions.json';
const BOOTH = id => `https://kentei-drill.booth.pm/items/${id}`;
const SITE = 'https://kamedono213.github.io/muryou-mondai/';
// 見られた数: Google アナリティクス(GA4)の測定ID。BOOTHのショップ設定にも同じIDを入れて、無料ページ→BOOTHの流れを1か所で見る。
// プロパティ作成は かずきさん(Googleのログインが要る)。IDが来たらここに入れて node build.js → push
const GA_ID = process.env.GA_ID || '';

const tenmonRaw = JSON.parse(fs.readFileSync(TENMON, 'utf8'));
const PAGES = [
  { dir: 'tenmon4', exam: '天文宇宙検定4級', title: '天文宇宙検定4級 問題 無料｜練習15問(解説つき)', color: '#1b2a5e', acc: '#ffd96a',
    lead: '天文宇宙検定4級(星博士ジュニア)の範囲から、15問を無料で解けます。答えを選ぶとすぐに正解と解説が出ます。',
    Q: (Array.isArray(tenmonRaw) ? tenmonRaw : tenmonRaw.questions).filter(q => !q.fig), booth: '9031724', n: 299, price: 500, opts: 4,
    extra: { name: '無料アプリ「ほしぞらドリル」', url: 'https://kamedono213.github.io/hoshizora-drill/', text: 'まちがえた問題をくり返したり、本番と同じ40問・50分の模擬試験ができる無料アプリもあります。' },
    src: '国立天文台・理科年表などで一般に使われる値' },
  { dir: 'heishu', exam: '危険物取扱者 丙種', title: '危険物取扱者 丙種 問題 無料｜練習15問(解説・出典つき)', color: '#7a1d12', acc: '#ffcf5a',
    lead: '危険物取扱者 丙種の「法令」「燃焼・消火」「危険物の性質」から、15問を無料で解けます。答えを選ぶとすぐに正解と解説、出典(条文名など)が出ます。',
    Q: require(ANABA + '/heishu/questions.js'), booth: '9323660', n: 100, price: 300, opts: 4,
    src: '消防法・危険物の規制に関する政令・規則(e-Gov法令検索)、石油会社の安全データシートなど' },
  { dir: 'bousaishi', exam: '防災士', title: '防災士 試験 問題 無料｜練習15問(解説・出典つき)', color: '#0f2d52', acc: '#ffd35a',
    lead: '防災士の資格取得試験の勉強で押さえておきたい内容から、15問を無料で解けます。2026年5月からの新しい防災気象情報(「レベル4土砂災害危険警報」など)の表現に合わせています。',
    Q: require(ANABA + '/bousai/questions.js').Q, booth: '9323716', n: 100, price: 300, opts: 3,
    src: '首相官邸「防災の手引き」・気象庁・東京消防庁・日本防災士機構の公開ページ、災害対策基本法' },
  { dir: 'jihatsu', exam: '児童発達支援士', title: '児童発達支援士 問題 無料｜練習15問(解説・出典つき)', color: '#1d5b47', acc: '#ffe07a',
    lead: '児童発達支援士の勉強で押さえておきたい、法律と「児童発達支援ガイドライン」(令和6年7月改訂)の内容から、15問を無料で解けます。',
    Q: require(ANABA + '/jihatsu/questions.js').Q, booth: '9323748', n: 100, price: 300, opts: 3,
    src: 'こども家庭庁「児童発達支援ガイドライン」、児童福祉法・発達障害者支援法などの法令(e-Gov法令検索)' },
];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function seeded(str) { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; }; }
function order(q) { const r = seeded(q.id + 'web'), a = q.a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const pick = Q => { const step = Q.length / 15; return Array.from({ length: 15 }, (_, i) => Q[Math.floor(i * step)]); };
const KANA = ['ア', 'イ', 'ウ', 'エ'];
const goat = () => GA_ID ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA_ID}');</script>` : '';

const head = (title, desc, url, color) => `<!doctype html><html lang="ja"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:type" content="website">
<meta name="theme-color" content="${color}">
<style>
*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,"Hiragino Sans","Yu Gothic UI",sans-serif;color:#1d2330;background:#f5f6f8;line-height:1.7;font-size:16px}
header{background:${color};color:#fff;padding:22px 18px 20px}header h1{font-size:22px;margin:0 0 6px;line-height:1.4}header p{margin:0;font-size:14px;opacity:.92}
main{max-width:720px;margin:0 auto;padding:14px}
.score{position:sticky;top:0;z-index:5;background:#fff;border-radius:10px;padding:8px 14px;margin:0 0 12px;box-shadow:0 1px 4px #0002;font-weight:700;display:flex;justify-content:space-between}
.q{background:#fff;border-radius:12px;padding:14px 14px 12px;margin:0 0 12px;box-shadow:0 1px 3px #0001}
.q h2{font-size:16px;margin:0 0 10px;font-weight:700}.q h2 b{color:${color};margin-right:6px}
.q button{display:block;width:100%;text-align:left;background:#f1f3f6;border:2px solid transparent;border-radius:10px;padding:11px 12px;margin:0 0 7px;font:inherit;color:inherit;cursor:pointer;min-height:44px}
.q button i{font-style:normal;font-weight:700;margin-right:8px;color:${color}}
.q button.ok{background:#e3f6e8;border-color:#2e9d57}.q button.ng{background:#fde8e6;border-color:#d0453a}.q.done button{cursor:default}
.ex{display:none;border-top:1px dashed #ccd;margin-top:6px;padding-top:8px;font-size:14.5px}.q.done .ex{display:block}.ex .r{font-weight:700}.ex small{display:block;color:#68707e;margin-top:4px}
.cta{background:#fff;border:3px solid ${color};border-radius:14px;padding:16px;margin:16px 0}.cta h2{margin:0 0 6px;font-size:18px;color:${color}}
.btn{display:inline-block;background:${color};color:#fff;text-decoration:none;font-weight:700;border-radius:99px;padding:11px 20px;margin-top:8px}
.sub{color:#555;font-size:14px}footer{max-width:720px;margin:0 auto;padding:10px 16px 40px;font-size:12.5px;color:#68707e}a{color:${color}}
</style>`;

const out = path.join(__dirname, 'docs');
fs.mkdirSync(out, { recursive: true });
for (const P of PAGES) {
  const qs = pick(P.Q);
  const url = SITE + P.dir + '/';
  const desc = `${P.exam}の練習問題15問を無料で。答えを選ぶとすぐに正解と解説が出ます。登録不要・スマホ対応。`;
  const items = qs.map((q, i) => {
    const opts = order(q).slice(0, P.opts);
    return `<section class="q" data-ok="${esc(q.a[0])}"><h2><b>問${i + 1}</b>${esc(q.q)}</h2>
${opts.map((o, k) => `<button data-v="${esc(o)}"><i>${KANA[k]}</i>${esc(o)}</button>`).join('')}
<div class="ex"><p class="r"></p><p>${esc(q.exp)}</p>${q.src ? `<small>出典: ${esc(q.src)}</small>` : ''}</div></section>`;
  });
  const cta = where => `<div class="cta"><h2>続きは${P.n}問版で</h2><p>${esc(P.exam)}のオリジナル問題集(PDF・全問解説${P.dir === 'tenmon4' ? '' : 'と出典'}つき)を、BOOTHで${P.price}円で出しています。このページの15問は、その中の一部です。</p>
<a class="btn" href="${BOOTH(P.booth)}?utm_source=muryou&utm_content=${P.dir}-${where}" rel="noopener">${P.n}問版を見る(BOOTH・${P.price}円)</a>
${P.extra ? `<p class="sub">${esc(P.extra.text)} <a href="${P.extra.url}">${esc(P.extra.name)}</a>(無料・登録不要)</p>` : ''}</div>`;
  const html = `${head(P.title, desc, url, P.color)}${goat('/' + P.dir + '/')}</head><body>
<header><h1>${esc(P.title)}</h1><p>${esc(P.lead)}</p></header>
<main><div class="score"><span>${esc(P.exam)} 練習15問</span><span id="sc">0 / 0 問正解</span></div>
${items.slice(0, 8).join('\n')}
${cta('mid')}
${items.slice(8).join('\n')}
<div id="end" class="cta" style="display:none"><h2 id="endt"></h2><p class="sub">まちがえた問題は、解説を読んでからもう一度。</p></div>
${cta('end')}
</main>
<footer><p>この問題は個人が作った非公式の練習問題です。試験の実施団体とは関係ありません。過去の試験問題は使っていないオリジナル問題です。答えは${esc(P.src)}で確認しています。法令や制度は改正されることがあるので、受験の前に実施団体の最新の案内もご確認ください。</p>
<p><a href="../">ほかの資格・検定の無料問題</a> ・ けんていドリル(BOOTH) <a href="https://kentei-drill.booth.pm/">kentei-drill.booth.pm</a></p></footer>
<script>
let done=0,ok=0;const sc=document.getElementById('sc');
document.querySelectorAll('.q').forEach(q=>{q.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(q.classList.contains('done'))return;q.classList.add('done');done++;
const right=b.dataset.v===q.dataset.ok;if(right)ok++;
q.querySelectorAll('button').forEach(x=>{if(x.dataset.v===q.dataset.ok)x.classList.add('ok')});if(!right)b.classList.add('ng');
q.querySelector('.r').textContent=right?'⭕ 正解！':'❌ ざんねん。正解は「'+q.dataset.ok+'」';sc.textContent=ok+' / '+done+' 問正解';
if(done===${qs.length}){const e=document.getElementById('end');e.style.display='block';document.getElementById('endt').textContent='${qs.length}問中 '+ok+'問 正解でした';
if(window.gtag)gtag('event','quiz_finish',{exam:'${P.dir}',score:ok});}})});
document.querySelectorAll('a.btn').forEach(a=>a.addEventListener('click',()=>{if(window.gtag)gtag('event','to_booth',{exam:'${P.dir}'});}));
</script></body></html>`;
  fs.mkdirSync(path.join(out, P.dir), { recursive: true });
  fs.writeFileSync(path.join(out, P.dir, 'index.html'), html);
  console.log(P.dir, qs.length, 'questions', qs.map(q => q.id).join(','));
}
// トップ(一覧)
const idx = `${head('資格・検定の問題 無料｜練習問題15問ずつ(解説つき)', '天文宇宙検定4級・危険物取扱者丙種・防災士・児童発達支援士の練習問題を、15問ずつ無料で解けます。', SITE, '#2a3550')}${goat('/')}</head><body>
<header><h1>資格・検定の問題 無料</h1><p>練習問題を15問ずつ、無料・登録不要で解けます。答えを選ぶとすぐに正解と解説が出ます。</p></header>
<main>${PAGES.map(P => `<div class="cta"><h2>${esc(P.exam)}</h2><p class="sub">${esc(P.lead)}</p><a class="btn" href="${P.dir}/">15問を解く</a></div>`).join('')}</main>
<footer><p>個人が作った非公式の練習問題です。各試験の実施団体とは関係ありません。問題集の全体版は けんていドリル(BOOTH)で出しています。</p></footer></body></html>`;
fs.writeFileSync(path.join(out, 'index.html'), idx);
fs.writeFileSync(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}sitemap.xml\n`);
fs.writeFileSync(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', ...PAGES.map(P => P.dir + '/')].map(p => `<url><loc>${SITE}${p}</loc></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(out, '.nojekyll'), '');
