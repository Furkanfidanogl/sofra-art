// Deterministic build budget, not a substitute for real-device CWV measurements.
const fs=require('node:fs'),path=require('node:path'),{gzipSync}=require('node:zlib'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),dist=path.join(root,'dist');
// Count the two first-paint font families, including their Turkish subsets.
const budgets={coverGzip:14*1024,clockGzip:36*1024,htmlGzip:23*1024,entryGzip:50*1024,totalJsGzip:120*1024,cssGzip:15*1024,fontTotal:220*1024,hero:120*1024,gallery320Total:100*1024};
const html=fs.readFileSync(path.join(dist,'index.html'),'utf8');
const entry=html.match(/<script[^>]+type="module"[^>]+src="([^"]+)"/)[1];
const files=fs.readdirSync(path.join(dist,'assets')).map(name=>{const bytes=fs.readFileSync(path.join(dist,'assets',name));return{file:`assets/${name}`,bytes:bytes.length,gzip:gzipSync(bytes).length};}).sort((a,b)=>b.bytes-a.bytes);
const imageManifest=require('../src/image-manifest.json');
const hero=html.match(/<link rel="preload" as="image" href="([^"]+)"/)[1];
const gallery320Total=Object.values(imageManifest).reduce((n,image)=>n+image.sources.find(s=>s.width===320).bytes,0);
for(const image of Object.values(imageManifest))for(const source of image.sources)assert.equal(fs.statSync(path.join(dist,source.src)).size,source.bytes,'Missing or stale image variant');
const sections=html.indexOf('<style data-sections-css>');
assert.ok(sections>html.indexOf('<h1 id="sofra-title">') && sections<html.indexOf('<section id="bu-gece"'),
  'The cover must precede below-fold rules, and the daily section must follow them');
const totals={coverGzip:gzipSync(html.slice(0,sections)).length,clockGzip:gzipSync(fs.readFileSync(path.join(dist,'home-clock.js'))).length,htmlGzip:gzipSync(html).length,entryGzip:files.find(f=>'/'+f.file===entry).gzip,totalJsGzip:files.filter(f=>f.file.endsWith('.js')).reduce((n,f)=>n+f.gzip,0),cssGzip:files.filter(f=>f.file.endsWith('.css')).reduce((n,f)=>n+f.gzip,0),fontTotal:fs.readdirSync(path.join(dist,'fonts')).filter(f=>/^night-(?:cormorant-garamond|inter)-(?:core|latin|latin-ext)-wght-normal\.woff2$/.test(f)).reduce((n,f)=>n+fs.statSync(path.join(dist,'fonts',f)).size,0),hero:fs.statSync(path.join(dist,hero)).size,gallery320Total};
for(const [name,bytes] of Object.entries(totals))assert.ok(bytes<=budgets[name],`${name}: ${bytes} exceeds ${budgets[name]}`);
assert.match(html,/<link[^>]+rel="preload"[^>]+as="image"[^>]+fetchpriority="high"/);
// In Chrome a font preload can hold first paint even with font-display: swap.
// Let the inline CSS request just the faces selected by the current language.
const inlineFonts=html.match(/<style data-fonts>([\s\S]*?)<\/style>/)?.[1];
assert.ok(inlineFonts?.includes('Cormorant Garamond') && inlineFonts.includes('Inter'),'Missing first-paint typography');
assert.ok(!/<link\b(?=[^>]*\brel=["']preload["'])(?=[^>]*\bas=["']font["'])/i.test(html),'Font preloads must not hold the first paint');
const sheets=[...html.matchAll(/data-full-style href="([^"]+)"/g)].map(match=>match[1]);
assert.equal(sheets.length,2);
for(const file of sheets){
  const css=fs.readFileSync(path.join(dist,file),'utf8');
  assert.ok(css.length>0);
  assert.doesNotMatch(css,/@import[^;]*night-fonts/);
}
assert.match(html,/<script[^>]*src="\/home-clock\.js"/);
assert.doesNotMatch(html,/rel="modulepreload"[^>]*href="\/(night-clock|light|play|cup|shop|collection|metrics)\.js"/);
assert.match(html,/<audio[^>]+preload="none"/);
assert.match(html,/<div id="app">\s*<header/,'Visible public shell must not wait for JavaScript');
assert.match(html,/<h1 id="sofra-title">\s*<span data-title="welcome">Hoş geldin\.[\s\S]*?<span data-title="day">Günaydın\.[\s\S]*?<span data-title="dusk">Biraz dur\.[\s\S]*?<span data-title="midnight">Uyuyamadın mı\?/);
assert.equal(/fonts\.googleapis\.com|googletagmanager|google-analytics/.test(html),false);
const fontCss=fs.readFileSync(path.join(dist,'fonts/night-fonts.css'),'utf8');assert.equal((fontCss.match(/font-display:\s*swap/g)||[]).length,15);
const report={checkedAt:new Date().toISOString(),budgets,totals,assets:files,measurement:'Static gzip/raw asset sizes; includes lazy JS chunks in total; excludes cached/conditional network behavior and user uploads. Not field CWV.'};
fs.mkdirSync(path.join(root,'reports'),{recursive:true});
fs.writeFileSync(path.join(root,'reports/asset-budget.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({budgets,totals}));
