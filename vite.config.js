import fs from 'node:fs';
import postcss from 'postcss';
import {build as bundle} from 'esbuild';
import path from 'node:path';
import {defineConfig,loadEnv,transformWithEsbuild} from 'vite';
import {pageTemplate} from './src/page-template.js';
import {daily,artworks} from './src/content.js';
import {nightGreeting,nightNumber} from './src/night-design.js';

// Send the header and cover before rules used only farther down the page.
function shellTokens(markup){
  const tokens=new Set();
  for(const [,attr,value] of markup.matchAll(/\b(class|id)="([^"]*)"/g)){
    for(const name of value.split(/\s+/))tokens.add((attr==='id'?'#':'.')+name);
  }
  return tokens;
}

function splitStyles(css,shell,cover){
  // Only the prefix before :is(), :not(), :nth-child(), etc. is unconditional.
  const prefix=selector=>selector.split('(',1)[0];
  const absent=(selector,tokens)=>!selector.includes('\\') &&
    (prefix(selector).match(/[.#][a-zA-Z_-][\w-]*/g)||[]).some(name=>!tokens.has(name));
  const root=postcss.parse(css);
  root.walkRules(rule=>{
    // Defer pointer hover effects, retaining grouped focus and checked states.
    const keep=rule.selectors.filter(sel=>!absent(sel,shell)&&!prefix(sel).includes(':hover'));
    if(!keep.length)rule.remove();
    else if(keep.length!==rule.selectors.length)rule.selectors=keep;
  });
  // Only ship keyframes referenced by the remaining inline declarations.
  const animations=new Set();
  root.walkDecls(/^animation(-name)?$/,decl=>{
    for(const token of decl.value.split(/[ ,]+/))animations.add(token);
  });
  root.walkAtRules('keyframes',rule=>{
    if(!animations.has(rule.params))rule.remove();
  });
  const later=root.clone();
  for(const sheet of [root,later]){
    sheet.walkRules(rule=>{
      const below=rule.selectors.every(sel=>absent(sel,cover));
      if(below!==(sheet===later))rule.remove();
    });
    sheet.walkAtRules(rule=>{if(rule.nodes?.length===0)rule.remove()});
  }
  return [root.toString(),later.toString()];
}

export default defineConfig(({mode})=>{
  const env=loadEnv(mode,process.cwd(),'VITE_');
  const readingScriptPath=path.resolve(process.cwd(),'src/reading-room.js');
  return {css:{postcss:{plugins:[{
    postcssPlugin:'inline-home-fonts',
    AtRule:{import(rule){
      // The HTML already provides these fonts. Avoid a nested network request.
      if(rule.params.includes('/fonts/night-fonts.css'))rule.remove();
    }}
  }]}},plugins:[{
    name:'sofra-public-shell',
    configureServer(server){
      server.middlewares.use('/sound-presence.js',(_req,res)=>{
        res.setHeader('Content-Type','application/javascript; charset=utf-8');
        res.end("import '/src/sound-presence.js';");
      });
      server.middlewares.use('/night-card.js',(_req,res)=>{
        res.setHeader('Content-Type','application/javascript; charset=utf-8');
        res.end(fs.readFileSync('src/quote-card.js','utf8'));
      });
      server.middlewares.use('/reading-room.js',(_req,res)=>{
        res.setHeader('Content-Type','application/javascript; charset=utf-8');
        res.end(fs.readFileSync(readingScriptPath,'utf8'));
      });
    },
    buildStart(){
      if(mode==='production')this.emitFile({type:'chunk',id:path.resolve('src/sound-presence.js'),fileName:'sound-presence.js'});
    },
    async generateBundle(){
      // Only the homepage loads this whole set. Other routes retain their own modules.
      const {outputFiles}=await bundle({
        entryPoints:['public/night-clock.js'],bundle:true,write:false,format:'esm',
        minify:true,target:'es2020',external:['./page-language.js','/night-card.js'],
      });
      this.emitFile({type:'asset',fileName:'home-clock.js',source:outputFiles[0].contents});
      this.emitFile({type:'asset',fileName:'night-card.js',source:fs.readFileSync('src/quote-card.js','utf8')});
      this.emitFile({type:'asset',fileName:'reading-room.js',source:fs.readFileSync(readingScriptPath,'utf8')});
    },
    transformIndexHtml:{order:'post',async handler(html,ctx){
      let home;
      if(ctx.bundle){
        // Keep the first paint independent of stylesheet round trips.
        const fonts=fs.readFileSync('public/fonts/night-fonts.css','utf8');
        const light=(await transformWithEsbuild(fs.readFileSync('public/light.css','utf8'),'light.css',{loader:'css',minify:true})).code;
        const clock=fs.readFileSync('public/clock-theme.js','utf8');
        html=html.replace('src="/night-clock.js"','src="/home-clock.js" fetchpriority="low"')
          .replaceAll('crossorigin src="/assets/', 'crossorigin fetchpriority="low" src="/assets/')
          .replaceAll('rel="modulepreload" crossorigin', 'rel="modulepreload" fetchpriority="low" crossorigin')
          .replace('<script src="/clock-theme.js"></script>',()=>'<script>'+clock+'</script>')
          .replace('<link href="/fonts/night-fonts.css?v=2" rel="stylesheet" />',()=>'<style data-fonts>'+fonts+'</style>')
          .replace('<link rel="stylesheet" href="/light.css">',()=>'<style data-light-css>'+light+'</style>')
          .replace(/<link [^>]*rel="stylesheet"[^>]*href="\/(assets\/[^"]+\.css)"[^>]*>/g,(_,file)=>{
            home=file;
            const css=String(ctx.bundle[file].source).replace(/@import[^;]*night-fonts\.css[^;]*;/g,'');
            return '<style data-home-css>'+css+'</style>';
          });
      }
      // Static, public defaults only: never read Auth, Firestore, cookies or local storage.
      // Runtime uses the same template and replaces this shell with the current daily data.
      const backend=(process.env.VITE_SOFRA_BACKEND_ENABLED??env.VITE_SOFRA_BACKEND_ENABLED)==='true';
      const now=new Date();
      const options={timeZone:'Europe/Istanbul'};
      const dateLabel=new Intl.DateTimeFormat('tr-TR',{...options,day:'numeric',month:'long',year:'numeric'}).format(now);
      const day=new Intl.DateTimeFormat('sv-SE',options).format(now);
      const shell=pageTemplate({d:daily,art:artworks[0],account:{loading:true,label:''},dateLabel,night:nightNumber(day),greeting:nightGreeting(now,'tr'),backend});
      // Anchors work immediately; application actions become available after JS initializes.
      const loadingShell=shell
        .replace(/>\n[ \t]+</g,'> <')
        .replace(/<button(?![^>]*\bdisabled\b)([^>]*)>/g,'<button disabled data-shell-button$1>');
      // An inert picture prevents speculative downloads of the wrong time of day.
      const scene = fs.readFileSync('src/first-scene.js','utf8');
      // Resolve both time-dependent elements together, before the next section can paint.
      const door = loadingShell.match(/<button\b[^>]*\bdata-midnight\b[^>]*>.*?<\/button>/)?.[0];
      if(!door)throw new Error('Missing midnight room entry');
      const ready = loadingShell.replace(door, '').replace(/<picture>.*?<\/picture>/, picture =>
        `<template>${picture}${door}</template><script>${scene}</script><noscript>${picture}</noscript>`);
      const page=html.replace('<div id="app"></div>',()=>`<div id="app">${ready}</div>`);
      if(!ctx.bundle)return page;
      const body=page.slice(page.indexOf('<body'));
      const shellTokensAll=shellTokens(body);
      // The live shell can add controls and cards before either full stylesheet arrives.
      for(const name of [
        '.header-scrolled', '.header-away',
        '.hero-quiet-note', '.light-picker', '#light-menu', '.week', '.on', '.mobile-nav-open',
        '.dock', '.spotify-player', '.minimized', '.spotify-inner', '.spotify-expand', '.spotify-note',
        '.book', '.art-card', '.art-image-button', '.art-meta', '.art-open', '.save-art',
        '.art-credit', '.art-note', '.art-pin', '.portrait', '.sofra-image-frame',
        '#oyuncaklar', '#played', '.shelf', '.toy', '.hidden-cat',
        '.night-note', '.reaction', '.winner',
        '#izleme', '.cinemas', '.episode', '.film-channel',
      ])shellTokensAll.add(name);
      // A visitor may move the mouse before the interactive styles load.
      shellTokensAll.add('.pointer-glow');
      const cover=shellTokens(body.slice(0,body.indexOf('</section>')));
      cover.add('.pointer-glow');
      const later=[];
      if(!home)throw new Error('Missing home stylesheet');
      const links=['/light.css','/'+home].map(href=>
        `<link rel="stylesheet" media="print" fetchpriority="low" data-full-style href="${href}">`).join('');
      return page.replace(/<style data-(light|home)-css>([\s\S]*?)<\/style>/g,
        (_,name,css)=>{
          const [first,rest]=splitStyles(css,shellTokensAll,cover);
          later.push(rest);
          return `<style data-${name}-css>${first}</style>`;
        })
        .replace('</section>',()=>`<style data-sections-css>${later.join('')}</style></section>`)
        .replace('</head>',links+'</head>');
    }}
  }]};
});
