import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { createEditorialController, validateEditorialContext, applyEditorialDraft } from '../src/editorial-client.js';
import { adminHTML } from '../src/admin-panel.js';

const source=fs.readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const section=(start,end)=>source.slice(source.indexOf(start),source.indexOf(end,source.indexOf(start)));

function actualAdmin(){
  const events={};let resolve;
  const result=new Promise(r=>resolve=r);
  const dialog={id:'admin-dialog',open:true,dataset:{},innerHTML:'',hasAttribute(){return this.open},contains(){return false},querySelector(){return null},showModal(){this.open=true},close(){this.open=false}};
  const sandbox={createEditorialController,validateEditorialContext,applyEditorialDraft,adminHTML,crypto,
    document:{querySelector(s){if(s==='#admin-dialog'||s==='#admin-dialog[open]'&&dialog.open)return dialog;return null;},querySelectorAll(){return[]},addEventListener(k,fn){events[k]=fn},body:{append(){},classList:{add(){}}}},
    imageLoading:{refresh(){}},closeButton:()=>'',dialogFocus:{remember(){},restore(){}},esc:s=>s,toast:()=>{},backendErrorMessage:e=>e.message,
    backendEnabled:()=>true,isAdmin:()=>true,showAccount:()=>{},getDaily:()=>({quote:'Söz',question:'Soru?',songTitle:'Şarkı',artwork:'moon'}),rememberEditor:()=>{},generateEditorial:()=>result,
    getAdminDashboard:async()=>({serverDate:'2026-11-11',packages:[],artworks:[]})};
  vm.createContext(sandbox);
  vm.runInContext(`let user={uid:'owner'},viewRevision=10,dashboardRequest=0,currentAdminTab='daily',adminDate='2026-11-12',artworkId=null,adminSnapshot={},adminEditor={date:'2026-11-12',daily:{quote:'Elle söz',question:'Elle soru?',songTitle:'Şarkı'},version:0},artworkEditor=null,selectedAsset=null,commentStatus='pending',uploadBusy=false,lastDeletedAsset=null,aiBusy=null,aiBusyContext=null,aiDraft=null,aiTicket=0;const defaultQuestion='Soru?';`+
    section('function labelDialog(', 'function openDialog(')+
    section('function openDialog(', "document.querySelectorAll('dialog').forEach")+
    section('function sameView(', 'async function refreshOpenAdmin(')+
    section('const editorialCtrl =', "document.addEventListener('click',async")+
    section("document.addEventListener('click',async", "document.addEventListener('click',e=>")+
    source.slice(source.indexOf(" document.addEventListener('change'")),sandbox);
  return {dialog,events,resolve,run:code=>vm.runInContext(code,sandbox),start:()=>vm.runInContext("editorialCtrl.onDraftClick({type:'note',target:'quote'})",sandbox)};
}

test('production controller, rendering and actual date/tab event handlers reject stale AI and clear visible loading',async()=>{
  for(const navigation of ['normal','date-roundtrip','tab-roundtrip','close']){
    const h=actualAdmin();const pending=h.start();assert.match(h.dialog.innerHTML,/Öneri hazırlanıyor/);
    if(navigation==='date-roundtrip'){
      for(const value of ['2026-11-13','2026-11-12']){h.events.change({target:{dataset:{control:'package-date'},value}});await Promise.resolve();await Promise.resolve();}
      assert.equal(h.run('viewRevision'),12);
    }
    if(navigation==='tab-roundtrip')for(const id of ['gallery','daily'])await h.events.click({target:{closest:()=>({dataset:{action:'admin-tab',id}})}});
    if(navigation==='close')h.run("closeDialog(document.querySelector('#admin-dialog'))");
    h.resolve({draft:'Gerçek bağlantıdan gelen öneri.'});await pending;
    assert.equal(h.run('aiBusy'),null);
    if(navigation==='normal'){assert.equal(h.run('aiDraft.text'),'Gerçek bağlantıdan gelen öneri.');assert.match(h.dialog.innerHTML,/Editoryal Taslak Önerisi/);}
    else assert.equal(h.run('aiDraft'),null);
    if(navigation==='close')assert.equal(h.dialog.open,false);
    else assert.equal(h.dialog.innerHTML.includes('Öneri hazırlanıyor'),false);
  }
});

test('in-place dialog rendering preserves the shared live feedback element',()=>{
  const feedback={parent:'dialog',exists:true};
  const dialog={dataset:{},hasAttribute:()=>true,contains:el=>el===feedback};
  Object.defineProperty(dialog,'innerHTML',{set(){if(feedback.parent==='dialog')feedback.exists=false;}});
  const context={document:{activeElement:null,querySelector:s=>s==='#toast'?(feedback.exists?feedback:null):dialog,body:{append(el){el.parent='body';}}},imageLoading:{refresh(){}},closeButton:()=>'',labelDialog:()=>{},viewRevision:7};
  vm.runInNewContext(section('function renderDialog(',"document.querySelectorAll('dialog').forEach")+";renderDialog('#admin-dialog','new','',true)",context);
  assert.equal(feedback.exists,true);assert.equal(feedback.parent,'body');assert.equal(context.viewRevision,7);
});

test('artwork hash navigation closes the modal on Back and invalidates an in-flight open',()=>{
  const dialog={open:true};let shown=null,closed=0,replaced=null,scrolled=null;
  const sandbox={location:{hash:'#eser-moon',pathname:'/',search:''},history:{replaceState:(_,__,u)=>{replaced=u;sandbox.location.hash='';}},window:{scrollTo:(a,b)=>{scrolled=[a,b];}},currentArtId:'moon',viewRevision:1,showArt:id=>shown=id,document:{querySelector:()=>dialog},closeDialog:()=>{closed++;dialog.open=false;}};
  vm.createContext(sandbox);vm.runInContext(section('function handleHash()',"window.addEventListener('hashchange'")+ ';handleHash()',sandbox);
  assert.equal(shown,'moon');assert.equal(closed,0);
  sandbox.location.hash='#kutuphane';vm.runInContext('handleHash()',sandbox);
  assert.equal(closed,1);assert.equal(dialog.open,false);assert.equal(sandbox.viewRevision,2);
  shown=null;sandbox.location.hash='#art-moon';vm.runInContext('handleHash()',sandbox);
  assert.equal(shown,'moon');
  sandbox.location.hash='#anasayfa';vm.runInContext('handleHash()',sandbox);
  assert.equal(replaced,'/');assert.equal(scrolled[0]?.top,0);assert.equal(scrolled[0]?.behavior,'smooth');
});

test('late notes preserve the settled section without double scrolling native anchors',async()=>{
  const feed=section('function rememberReadingPosition(', 'const feedback=createFeedback(');
  for(const [native,scrollY,growth,expected] of [
    [false,3881,253,[253]], [false,4134,-253,[-253]], [false,0,253,[]], [true,3881,253,[]]
  ]){
    let top=1000;
    const changes=[];
    const gallery={isConnected:true,getBoundingClientRect:()=>({top})};
    const sandbox={
      window:{scrollY,scrollBy:move=>{assert.equal(move.behavior,'instant');changes.push(move.top)}},
      innerHeight:549,document:{querySelectorAll:()=>[gallery]},CSS:{supports:()=>native},
      backendEnabled:()=>true,afterScroll:async()=>{top=68},renderTable:()=>{top+=growth},
      publicRequest:0,remoteComments:new Map(),remotePending:[],tableKey:'legacy',
      displayedDay:'today',catalog:[],artworks:[],remoteDaily:null,
      midnightTimer:null,clearTimeout,currentCommentId:null
    };
    vm.runInNewContext(feed,sandbox);
    await sandbox.refreshPublic('table',true,async()=>({comments:[],daily:null,serverDate:'today'}));
    assert.deepEqual(changes,expected);
  }
});

test('reload resets section hashes to clean main URL and scrolls to top while preserving artwork shares',()=>{
  let replaced=[],scrolled=[];
  const makeSandbox=(hash,navType)=>({
    location:{hash,pathname:'/',search:''},
    history:{scrollRestoration:'auto',replaceState:(_,__,u)=>{replaced.push(u);}},
    performance:{getEntriesByType:()=>[{type:navType}]},
    window:{scrollTo:(x,y)=>scrolled.push([x,y])}
  });
  const fn=section('function resetInitialPosition()','function handleHash()');
  const s1=makeSandbox('#kutuphane','reload');
  vm.runInNewContext(fn+';resetInitialPosition()',s1);
  assert.equal(s1.history.scrollRestoration,'manual');
  assert.deepEqual(replaced,['/']);assert.deepEqual(scrolled,[[0,0]]);
  replaced=[];scrolled=[];
  const s2=makeSandbox('#eser-moon','reload');
  vm.runInNewContext(fn+';resetInitialPosition()',s2);
  assert.deepEqual(replaced,[]);assert.deepEqual(scrolled,[]);
  replaced=[];scrolled=[];
  const first=makeSandbox("", "navigate");
  vm.runInNewContext(fn+";resetInitialPosition()",first);
  assert.deepEqual(scrolled,[]);
  const s3=makeSandbox('#anasayfa','navigate');
  vm.runInNewContext(fn+';resetInitialPosition()',s3);
  assert.deepEqual(replaced,['/']);
});

test('Mobile startup defers the initial gallery once and respects existing cards and deep links',()=>{
  const code=section('function prepareGallery()', 'function renderGallery()')+'prepareGallery()';
  for(const scenario of ['first','populated','replaced','fragment','desktop','unsupported']){
    let pending, renders=0;
    const grid={isConnected:true,firstElementChild:null};
    const context={
      document:{querySelector:selector=>{assert.equal(selector,'#gallery');return grid}},
      location:{hash:scenario==='fragment'?'#okuma':''},
      matchMedia:()=>({matches:scenario!=='desktop'}),
      renderGallery:()=>{renders++},
      requestIdleCallback:scenario==='unsupported'?undefined:(callback,options)=>{
        assert.ok(options.timeout>0 && options.timeout<=350);
        pending=callback;
      },
    };
    context.window=context;
    vm.runInNewContext(code,context);
    if(['fragment','desktop','unsupported'].includes(scenario)){
      assert.equal(renders,1);
      assert.equal(pending,undefined);
      continue;
    }
    assert.equal(renders,0);
    if(scenario==='populated')grid.firstElementChild={};
    if(scenario==='replaced')grid.isConnected=false;
    pending();
    assert.equal(renders,scenario==='first'?1:0);
  }
});
