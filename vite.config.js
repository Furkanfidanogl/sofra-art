import fs from 'node:fs';
import path from 'node:path';
import {defineConfig,loadEnv} from 'vite';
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
    transformIndexHtml(html){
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
      return html.replace('<div id="app"></div>',`<div id="app">${loadingShell}</div>`);
    }
  }]};
});
