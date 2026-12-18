import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import museum from '../src/museum.js';

const read=file=>readFileSync(file,'utf8');
const origin='https://sofrart.tr';
test('Every public page has its own share image and sitemap entry',()=>{
  const urls=[...read('public/sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
  const paths=['/',...readdirSync('public',{recursive:true}).filter(p=>p.endsWith('/index.html')).map(p=>'/'+p.slice(0,-10))];
  assert.deepEqual(urls.sort(),paths.map(p=>origin+p).sort());
  const images=new Set();
  for(const path of paths){
    const page=read((path==='/'?'':'public'+path)+'index.html');
    assert.doesNotMatch(page,/noindex/i);
    assert.match(page,/<meta name="description" content="[^"]{20,}"/,path);
    const image=page.match(/property="og:image" content="([^"]+)"/)?.[1];
    assert.ok(image?.startsWith(origin+'/images/') && existsSync('public'+image.slice(origin.length)),path);
    assert.ok(page.includes('name="twitter:image" content="'+image+'"'),path);
    assert.match(page,/name="twitter:title" content=".+?"/);
    images.add(image);
  }
  assert.equal(images.size,paths.length);
});
test('Night navigation stops at archive boundaries',()=>{
  for(let i=1;i<=16;i++){
    const path=n=>'/gece/'+String(n).padStart(3,'0')+'/';
    const page=read('public'+path(i)+'index.html');
    for(const [rel,n] of [['prev',i-1],['next',i+1]]){
      const href=page.match(new RegExp('rel="'+rel+'" href="([^"]+)"'))?.[1];
      assert.equal(href,n>=1 && n<=16?path(n):undefined);
    }
  }
});
test('Museum labels and observation notes',()=>{
  assert.equal(new Set(museum.map(a=>a.description)).size,museum.length);
  for(const art of museum){
    assert.match(art.credit,/\d{3}/);
    assert.doesNotMatch(art.credit+' '+art.tag,/\b(?:possibly|ca\.|probably|or|The Met)\b/i);
  }
});
