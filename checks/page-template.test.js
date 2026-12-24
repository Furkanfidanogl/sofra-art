import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import {pageTemplate} from '../src/page-template.js';
import {daily,artworks} from '../src/content.js';
import {renderQuoteCardCanvas} from '../src/quote-card.js';
const require = createRequire(import.meta.url);
const { dailyInput } = require('../functions/domain.cjs');
test('the shared public shell contains visible first-paint content and working anchor targets without private account state',()=>{
  const html=pageTemplate({d:daily,art:artworks[0],account:{loading:true,label:''},dateLabel:'BİRAZ DUR.'});
  assert.match(html,/<h1 id="sofra-title">\s*<span data-title="welcome">Hoş geldin\.[\s\S]*?<span data-title="day">Günaydın\.[\s\S]*?<span data-title="dusk">Biraz dur\.[\s\S]*?<span data-title="midnight">Uyuyamadın mı\?/);assert.match(html,/id="gece-masasi"/);assert.match(html,/id="kutuphane"/);assert.match(html,/id="gunun-dozu"/);assert.match(html,/id="okuma"/);
  assert.match(html,/srcset=/);assert.equal((html.match(/<h1\b/g)||[]).length,1);
  assert.match(html,/https:\/\/fatihfidanogl\.gumroad\.com\/l\/ggxult/);
  assert.match(html,/https:\/\/x\.com\/sofrart/);
  assert.match(html,/data-action="share-quote"/);
  assert.match(html,/data-action="lang"/);
  assert.match(html,/href="\/oku\/yavaslamak-da-bir-yere-varmaktir\/"/);
  assert.equal(html.includes('alt=""'),false,'All rendered images must carry meaningful alt text');
  assert.doesNotMatch(html,/Furkan|admin-dialog|Bearer /);
});
test('English mode translates UI, footer links, readings, and uses optional quoteEn/questionEn when provided',()=>{
  const html=pageTemplate({
    d:{...daily,quoteEn:'Take a slow breath.',questionEn:'What brought you calm today?'},
    art:artworks[0],
    account:{loading:false,label:'İçeri buyur'},
    dateLabel:'DECEMBER 4, 2026',
    lang:'en',
  });
  assert.match(html,/Pause a little\./);
  assert.match(html,/Take a slow breath\./);
  assert.match(html,/What brought you calm today\?/);
  assert.match(html,/Sofra Shop/);
  assert.match(html,/Step inside/);
  const parsed=dailyInput({quote:daily.quote,quoteEn:'Take a slow breath.',question:'Soru?',questionEn:'Question?',artwork:'moon',songTitle:'Track'});
  assert.equal(parsed.quoteEn,'Take a slow breath.');
  assert.equal(parsed.questionEn,'Question?');
});
test('quote card renderer produces a 1080x1920 vertical canvas stamped with sofrart.tr',()=>{
  const drawn=[];
  const ctx={
    createLinearGradient:()=>({addColorStop(){}}),
    createRadialGradient:()=>({addColorStop(){}}),
    fillRect(){},strokeRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},
    measureText:text=>({width:text.length*26}),
    fillText(text){drawn.push(text);},
  };
  const doc={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
  const canvas=renderQuoteCardCanvas(doc,{quote:daily.quote,credit:daily.quoteCredit,lang:'tr'});
  assert.equal(canvas.width,1080);assert.equal(canvas.height,1920);
  assert.ok(drawn.includes('sofrart.tr'));
  assert.ok(drawn.some(s=>s.includes('BU GECENİN SÖZÜ')));
});
test('shared rendering escapes untrusted published metadata and account names',()=>{
  const payload='<img src=x onerror=alert(1)>';
  const html=pageTemplate({d:{...daily,quote:payload,question:payload,songTitle:payload},art:{...artworks[0],title:payload,alt:payload},account:{loading:false,label:payload},dateLabel:'Bugün'});
  assert.equal(html.includes(payload),false);assert.ok(html.includes('&lt;img'));
});
