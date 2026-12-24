import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import manifest from '../src/image-manifest.json' with {type:'json'};
import {imageSource,imageAttributes} from '../src/responsive-image.js';
test('responsive local variants match their sources, exist and share the hero preload contract',()=>{
  for(const [src,value]of Object.entries(manifest)){
    const source=fs.readFileSync(new URL('../public'+src,import.meta.url));
    assert.equal(createHash('sha256').update(source).digest('hex'),value.sourceHash,'Regenerate variants when a source image changes');
    assert.ok(value.sources.length>=3);let width=0;
    for(const item of value.sources){assert.ok(item.width>width);width=item.width;assert.equal(fs.statSync(new URL('../public'+item.src,import.meta.url)).size,item.bytes);}
    assert.equal(imageSource(src),value.sources.at(-1).src);
    assert.match(imageAttributes(src),/srcset=/);
  }
  // A fixed CDN Link header would fetch daylight even for dusk and midnight.
  const headers=fs.readFileSync(new URL('../netlify.toml',import.meta.url),'utf8');
  assert.doesNotMatch(headers,/^\s*Link\s*=.*images\/night\/hero/im);
  const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
  const template=fs.readFileSync(new URL('../src/page-template.js',import.meta.url),'utf8');
  for(const [image,query] of [['hero-mobile','max-width: 680px'],['hero','min-width: 681px']]){
    assert.ok(html.includes(`href="/images/night/${image}.avif" media="(${query})" type="image/avif"`));
    assert.ok(template.includes(`/images/night/${image}.webp`));
    assert.ok(template.includes(`/images/night/${image}.avif`));
    for(const suffix of ['', '-dusk','-midnight']){
      const name=image.replace('hero','hero'+suffix);
      const size=ext=>fs.statSync(new URL(`../public/images/night/${name}.${ext}`,import.meta.url)).size;
      assert.ok(size('avif')>1000 && size('avif')<size('webp'));
    }
  }
});
test('arbitrary or private uploaded images never enter the local transformation allowlist',()=>{
  for(const src of ['toString','__proto__','constructor','https://example.com/private','https://europe-west1-sofra-512816.cloudfunctions.net/publicArtwork?id=art-test','/images/../secret','" onerror="alert(1)']){assert.equal(imageSource(src),src);assert.equal(imageAttributes(src),'');}
});
