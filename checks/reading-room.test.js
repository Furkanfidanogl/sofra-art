import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  toggleNotebookEntry,
  latestQuoteForCard,
  buildPinterestShareUrl,
  isValidEmail,
  renderPinterestCardCanvas,
} from '../src/reading-room.js';

test('Gizli Defter toggles quotes privately and feeds the latest quote to the Pinterest card', () => {
  const first = toggleNotebookEntry([], {
    text: 'Manzara oradaydı; ben değildim.',
    slug: 'yavaslamak-da-bir-yere-varmaktir',
    title: 'Yavaşlamak da bir yere varmaktır.',
  });
  assert.equal(first.saved, true);
  assert.equal(first.entries.length, 1);

  const second = toggleNotebookEntry(first.entries, {
    text: 'Bunlar verimli şeyler değil. Zaten mesele de bu.',
    slug: 'yavaslamak-da-bir-yere-varmaktir',
    title: 'Yavaşlamak da bir yere varmaktır.',
  });
  assert.equal(second.saved, true);
  assert.equal(second.entries.length, 2);
  assert.equal(latestQuoteForCard(second.entries, 'Varsayılan'), 'Bunlar verimli şeyler değil. Zaten mesele de bu.');

  const removed = toggleNotebookEntry(second.entries, {
    text: 'Bunlar verimli şeyler değil. Zaten mesele de bu.',
  });
  assert.equal(removed.saved, false);
  assert.equal(removed.entries.length, 1);
  assert.equal(latestQuoteForCard(removed.entries, 'Varsayılan'), 'Manzara oradaydı; ben değildim.');
  assert.equal(latestQuoteForCard([], 'Varsayılan'), 'Varsayılan');
});

test('Pinterest share URL, email validator, and 1000x1500 Pinterest card canvas work cleanly', () => {
  const shareUrl = buildPinterestShareUrl({
    url: 'https://sofrart.tr/oku/yavaslamak-da-bir-yere-varmaktir/',
    media: 'https://sofrart.tr/images/quiet-lake.jpg',
    quote: 'Belki varılacak yer, tam da durduğun yerdir.',
  });
  assert.match(shareUrl, /^https:\/\/pinterest\.com\/pin\/create\/button\/\?/);
  assert.match(shareUrl, /sofrart\.tr/);

  assert.equal(isValidEmail('okur@sofrart.tr'), true);
  assert.equal(isValidEmail('gecersiz-adres'), false);

  const drawn = [];
  const ctx = {
    createLinearGradient: () => ({ addColorStop() {} }),
    fillRect() {},
    strokeRect() {},
    beginPath() {},
    moveTo() {},
    lineTo() {},
    stroke() {},
    measureText: text => ({ width: text.length * 24 }),
    fillText(text) { drawn.push(text); },
  };
  const doc = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) };
  const canvas = renderPinterestCardCanvas(doc, {
    quote: 'Belki varılacak yer, tam da durduğun yerdir.',
    title: 'Yavaşlamak da bir yere varmaktır.',
  });
  assert.equal(canvas.width, 1000);
  assert.equal(canvas.height, 1500);
  assert.ok(drawn.includes('sofrart.tr'));
  assert.ok(drawn.some(s => s.includes('OKUMA ODASI')));
});

test('all three Reading Room HTML pages implement the full ritual, CSP-clean module script, zero empty alt, and JSON-LD', () => {
  const slugs = [
    'yavaslamak-da-bir-yere-varmaktir',
    'bir-resmi-anlamak-zorunda-miyiz',
    'kucuk-seylerin-tarafini-tutmak',
  ];
  for (const slug of slugs) {
    const html = fs.readFileSync(new URL(`../public/oku/${slug}/index.html`, import.meta.url), 'utf8');
    assert.equal(html.includes('alt=""'), false, `${slug} must have zero empty alt attributes`);
    assert.match(html, /<script type="module" src="\/reading-room\.js"><\/script>/);
    const nonJsonScripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)]
      .filter(m => !m[1].includes('application/ld+json'));
    assert.equal(nonJsonScripts.length, 1, `${slug} must only include the external reading-room module script`);
    assert.equal(nonJsonScripts[0][2].trim(), '', `${slug} must not have inline JS under strict CSP`);

    const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(ldMatch, `${slug} missing JSON-LD`);
    const ld = JSON.parse(ldMatch[1]);
    assert.ok(ld['@graph'].some(item => item['@type'] === 'Article'));
    assert.ok(ld['@graph'].some(item => item['@type'] === 'BreadcrumbList'));

    assert.ok(html.indexOf('<h1>') < html.indexOf('class="ritual-section"'));
    assert.doesNotMatch(html,/sofra-letter-form|etsy\.com/);
    for (const token of [
      'data-action="type-size"',
      'data-action="open-notebook"',
      'data-sound="silence"',
      'data-sound="rain"',
      'data-sound="fireplace"',
      'data-sound="night"',
      'data-action="ritual-pause"',
      'data-save-quote=',
      'id="light-pause"',
      'data-seal="İyi geldi"',
      'data-seal="Düşündürdü"',
      'data-seal="Saklıyorum"',
      'id="pin-save-link"',
      'data-action="download-card"',
      'id="table-sentence-form"',
      'class="door-card"',
    ]) {
      assert.equal(html.includes(token), true, `${slug} missing ${token}`);
    }
  }
});
