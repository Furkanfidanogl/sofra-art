import fs from 'node:fs';
import path from 'node:path';
import {defineConfig,loadEnv,transformWithEsbuild} from 'vite';
import {pageTemplate} from './src/page-template.js';
import {daily,artworks} from './src/content.js';
import {nightGreeting,nightNumber} from './src/night-design.js';

export default defineConfig(({mode})=>{
  const env=loadEnv(mode,process.cwd(),'VITE_');
  const readingScriptPath=path.resolve(process.cwd(),'src/reading-room.js');
  return {plugins:[{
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
    generateBundle(){
      this.emitFile({type:'asset',fileName:'night-card.js',source:fs.readFileSync('src/quote-card.js','utf8')});
      this.emitFile({type:'asset',fileName:'reading-room.js',source:fs.readFileSync(readingScriptPath,'utf8')});
    },
    transformIndexHtml:{order:'post',async handler(html,ctx){
      if(ctx.bundle){
        // Keep the first paint independent of stylesheet round trips.
        const fonts=fs.readFileSync('public/fonts/night-fonts.css','utf8');
        const light=(await transformWithEsbuild(fs.readFileSync('public/light.css','utf8'),'light.css',{loader:'css',minify:true})).code;
        const clock=fs.readFileSync('public/clock-theme.js','utf8');
        html=html.replace('<script src="/clock-theme.js"></script>',()=>'<script>'+clock+'</script>')
          .replace('<link href="/fonts/night-fonts.css?v=2" rel="stylesheet" />',()=>'<style data-fonts>'+fonts+'</style>')
          .replace('<link rel="stylesheet" href="/light.css">',()=>'<style data-light-css>'+light+'</style>')
          .replace(/<link [^>]*rel="stylesheet"[^>]*href="\/(assets\/[^"]+\.css)"[^>]*>/g,(_,file)=>{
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
      const loadingShell=shell.replace(/<button(?![^>]*\bdisabled\b)([^>]*)>/g,'<button disabled data-shell-button$1>');
      // An inert picture prevents speculative downloads of the wrong time of day.
      const scene = fs.readFileSync('src/first-scene.js','utf8');
      const ready = loadingShell.replace(/<picture>.*?<\/picture>/, picture =>
        `<template>${picture}</template><script>${scene}</script><noscript>${picture}</noscript>`);
      return html.replace('<div id="app"></div>',()=>`<div id="app">${ready}</div>`);
    }}
  }]};
});
