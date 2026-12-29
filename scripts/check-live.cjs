// Read-only post-deploy gate. No cookies, user credentials or mutations.
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const assert=require('node:assert/strict');
const canonicalOrigin='https://sofrart.tr';
const origin=process.env.SOFRA_LIVE_ORIGIN||canonicalOrigin;
const root=path.resolve(__dirname,'..');
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
async function read(url){return fetch(new URL(url,origin),{signal:AbortSignal.timeout(20000)});}
(async()=>{
  const home=await read('/');assert.equal(home.status,200);const html=await home.text();
  assert.doesNotMatch(home.headers.get('link') || '',/images\/night\/hero/i,'Unexpected fixed scene preload');
  const metadata={title:html.match(/<title>([^<]+)<\/title>/)?.[1],description:html.match(/<meta name="description" content="([^"]+)"/)?.[1],canonical:html.match(/rel="canonical" href="([^"]+)"/)?.[1],ogImage:html.match(/property="og:image" content="([^"]+)"/)?.[1]};
  assert.match(metadata.title,/Sofra Art/);assert.ok(metadata.description?.length>20);assert.equal(metadata.canonical,canonicalOrigin+'/');
  assert.equal(new URL(metadata.ogImage).origin,canonicalOrigin);
  const og=await read(new URL(metadata.ogImage).pathname);assert.equal(og.status,200);assert.match(og.headers.get('content-type'),/^image\//);
  assert.match(html,/<meta name="twitter:card" content="summary_large_image"/);
  assert.match(html,/<link rel="alternate" hreflang="tr" href="https:\/\/sofrart\.tr\/"/);
  assert.match(html,/<meta property="og:image:width" content="1200"/);
  assert.match(html,/<meta name="twitter:image" content="https:\/\/sofrart\.tr\/images\/night\/share-home\.jpg"/);
  const ldMatch=html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(ldMatch,'Missing JSON-LD structured data');
  const ldJson=JSON.parse(ldMatch[1]);
  assert.ok(Array.isArray(ldJson['@graph'])&&ldJson['@graph'].some(item=>item['@type']==='WebSite'&&item.url===canonicalOrigin+'/'),'Valid WebSite JSON-LD required');
  const robots=await read('/robots.txt');assert.equal(robots.status,200);
  const robotsText=await robots.text();
  assert.match(robotsText,/Allow: \//);
  assert.match(robotsText,new RegExp(`Sitemap: ${canonicalOrigin.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}/sitemap\\.xml`));
  const indexingHeader=home.headers.get('x-robots-tag')||'';
  assert.equal(/index/i.test(indexingHeader)&&!/noindex/i.test(indexingHeader),true,`Expected indexable X-Robots-Tag, got: ${indexingHeader}`);
  const headers={nosniff:home.headers.get('x-content-type-options')==='nosniff',frameDenied:home.headers.get('x-frame-options')==='DENY',hsts:home.headers.get('strict-transport-security')?.includes('max-age=31536000')===true,csp:home.headers.get('content-security-policy')?.includes("frame-ancestors 'none'")===true};
  for(const [name,pass]of Object.entries(headers))assert.equal(pass,true,`Missing security header: ${name}`);
  const built=fs.readFileSync(path.join(root,'dist/index.html'),'utf8');
  // A change in the preload order can leave every JS and CSS hash untouched.
  const preloads=markup=>markup.match(/<link\b[^>]*\brel=["']preload["'][^>]*>/gi) || [];
  assert.deepEqual(preloads(html),preloads(built),'Published preload hints differ from this release');
  for(const name of ['data-fonts','data-light-css','data-home-css','data-sections-css']){
    const pattern=new RegExp('<style '+name+'>([\\s\\S]*?)</style>');
    const expected=built.match(pattern)?.[1],actual=html.match(pattern)?.[1];
    assert.ok(expected && actual,'Missing '+name);
    assert.equal(sha(actual),sha(expected),'Styles differ: '+name);
  }
  const entry=html.match(/<script[^>]+type="module"[^>]+src="([^"]+)"/)?.[1];
  assert.ok(entry && built.includes(entry),'Unexpected JS entry');
  const sheets=[...html.matchAll(/data-full-style href="([^"]+)"/g)].map(match=>match[1]);
  assert.equal(sheets.length,2,'Missing interactive stylesheets');
  assert.ok(sheets.every(file=>built.includes('data-full-style href="'+file+'"')),'Unexpected stylesheet');
  const assets=[entry,...sheets,'/no-script.css','/home-clock.js','/shop.js','/cup.js','/light.js','/metrics.js','/play.js','/clock-theme.js',
    '/night-clock.js','/rooms.js','/page-language.js','/pages-en.js','/archive-en.js','/stories-en.js','/privacy-en.js','/reading-room.css'];
  const matches=await Promise.all(assets.map(async url=>{
    const response=await read(url);assert.equal(response.status,200);const actual=Buffer.from(await response.arrayBuffer());const expected=fs.readFileSync(path.join(root,'dist',url));assert.equal(sha(actual),sha(expected),`Build differs: ${url}`);return{url,matchesBuild:true,immutable:response.headers.get('cache-control')?.includes('immutable')===true};
  }));
  const sitemap=fs.readFileSync(path.join(root,'dist/sitemap.xml'),'utf8');
  const pages=new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([,url])=>{
    const parsed=new URL(url);
    assert.equal(parsed.origin,canonicalOrigin,'Unexpected sitemap origin');
    return parsed.pathname;
  }));
  assert.ok(pages.has('/') && pages.has('/oku/') && pages.has('/gizlilik/'),'Missing public pages');
  const expectedRoutes=[...pages].filter(url=>url!=='/'); // Home was verified above.
  expectedRoutes.push('/sofra.webmanifest','/reading-index.js','/night.css','/reading-room.js',
    '/sitemap.xml','/favicon.svg','/fonts/fonts.css','/sofra-release-missing-page');
  const routes=await Promise.all(expectedRoutes.map(async url=>{
    const status=url==='/sofra-release-missing-page'?404:200;
    const response=await read(url);assert.equal(response.status,status,`Wrong route status: ${url}`);
    const body=await response.text();
    if(pages.has(url)){
      assert.ok(body.includes(`rel="canonical" href="${canonicalOrigin}${url}"`),`Wrong canonical: ${url}`);
      assert.doesNotMatch(response.headers.get('x-robots-tag')||'',/noindex/i,`Unexpected noindex: ${url}`);
    }
    if(url==='/sitemap.xml')assert.equal(sha(body),sha(sitemap),'Published sitemap differs from this release');
    if(url==='/gizlilik/'){assert.equal(body.includes('fatihfidanogl@gmail.com'),true);assert.equal(body.includes('BreadcrumbList'),true);}
    if(url.startsWith('/oku/')&&url!=='/oku/'){assert.equal(body.includes('"@type":"Article"'),true,`Missing Article JSON-LD on ${url}`);assert.equal(body.includes('BreadcrumbList'),true);}
    if(url==='/sitemap.xml'){assert.equal(body.includes(`${canonicalOrigin}/`),true);assert.equal(body.includes(`${canonicalOrigin}/oku/yavaslamak-da-bir-yere-varmaktir/`),true);}
    if(status===404)assert.equal(body.includes('noindex'),true,'404 page must remain noindex');
    return{url,status:response.status};
  }));
  const cross=await fetch('https://europe-west1-sofra-512816.cloudfunctions.net/manageMyData',{method:'OPTIONS',headers:{origin:'https://untrusted.invalid','access-control-request-method':'POST','access-control-request-headers':'authorization,content-type'},signal:AbortSignal.timeout(20000)});
  const allowedOrigin=cross.headers.get('access-control-allow-origin');
  assert.notEqual(allowedOrigin,'https://untrusted.invalid','Untrusted browser origin must not be reflected');
  assert.notEqual(allowedOrigin,'*','A wildcard must not allow untrusted origins');
  const legacyCross=await fetch('https://europe-west1-sofra-512816.cloudfunctions.net/manageMyData',{method:'OPTIONS',headers:{origin:'https://sofra-art.netlify.app','access-control-request-method':'POST','access-control-request-headers':'authorization,content-type'},signal:AbortSignal.timeout(20000)});
  assert.notEqual(legacyCross.headers.get('access-control-allow-origin'),'https://sofra-art.netlify.app','Legacy netlify.app origin must no longer be allowed by backend CORS');
  const legacyRedirect=await fetch('https://sofra-art.netlify.app/',{redirect:'manual',signal:AbortSignal.timeout(20000)});
  assert.equal(legacyRedirect.status,301,'Legacy netlify.app host must 301 redirect to canonical domain');
  assert.equal(legacyRedirect.headers.get('location'),canonicalOrigin+'/','Legacy redirect must target https://sofrart.tr/');
  const trusted=await fetch('https://europe-west1-sofra-512816.cloudfunctions.net/manageMyData',{method:'OPTIONS',headers:{origin:canonicalOrigin,'access-control-request-method':'POST','access-control-request-headers':'authorization,content-type'},signal:AbortSignal.timeout(20000)});
  assert.equal(trusted.headers.get('access-control-allow-origin'),canonicalOrigin,'Canonical origin must be allowed by backend CORS');
  const report={checkedAt:new Date().toISOString(),origin,metadata,ogImageStatus:og.status,structuredDataValid:true,robotsAllowAll:true,headers,assets:matches,routes,untrustedCorsOriginAllowed:false,legacyCorsOriginAllowed:false,legacyHost301Redirect:true,canonicalCorsOriginAllowed:true,indexing:indexingHeader,containsRemoteGoogleFont:html.includes('fonts.googleapis.com')};
  fs.mkdirSync(path.join(root,'reports'),{recursive:true});
  fs.writeFileSync(path.join(root,'reports/go-live-live.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));
})().catch(error=>{console.error('LIVE_GATE_FAILED',error.message);process.exitCode=1});
