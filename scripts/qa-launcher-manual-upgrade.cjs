
const fs=require('node:fs/promises'), path=require('node:path'), net=require('node:net');
const {spawn}=require('node:child_process'); const {setTimeout:sleep}=require('node:timers/promises');
const assert=require('node:assert/strict');
async function waitFor(fn,label,ms=25000){
 const end=Date.now()+ms;let error;
 while(Date.now()<end){try{const x=await fn();if(x)return x;}catch(e){error=e;}await sleep(150);}
 throw Error('Timed out '+label,{cause:error});
}
async function freePort(){const s=net.createServer();await new Promise(r=>s.listen(0,'127.0.0.1',r));const p=s.address().port;await new Promise(r=>s.close(r));return p;}
async function connect(page){
 const ws=new WebSocket(page.webSocketDebuggerUrl);
 await new Promise((r,j)=>{ws.addEventListener('open',r,{once:true});ws.addEventListener('error',j,{once:true});});
 const pending=new Map();let seq=0;const listeners=new Map();
 ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id){const cb=pending.get(m.id);pending.delete(m.id);cb?.(m);}else{for(const fn of listeners.get(m.method)??[])void fn(m.params);}});
 const send=async(method,params={})=>{const id=++seq;const result=await new Promise(r=>{pending.set(id,r);ws.send(JSON.stringify({id,method,params}));});if(result.error)throw Error(method+': '+result.error.message);return result.result;};
 const evaluate=async(expression)=>{const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true,userGesture:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description??r.exceptionDetails.text);return r.result.value;};
 return {send,evaluate,id:page.id,close:()=>ws.close(),on:(event,fn)=>listeners.set(event,[...(listeners.get(event)??[]),fn])};
}
async function launch(qa,profile='current',offline=false,exe=path.join(qa,'release','mecraft-launcher.exe'),nativeProfile=false){
 const port=await freePort();
 const appdata=nativeProfile ? process.env.LOCALAPPDATA : path.join(qa,'isolated-local-data');
 const profileDir=nativeProfile ? path.join(appdata,'com.mecraft.medocs') : path.join(qa,'webview-'+profile);
 await fs.mkdir(appdata,{recursive:true});
 const env={...process.env,LOCALAPPDATA:appdata,WEBVIEW2_USER_DATA_FOLDER:profileDir,WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS:'--remote-debugging-port='+port};
 if(nativeProfile){
   const policy=String.raw`HKLM\SOFTWARE\Policies\Microsoft\Edge\WebView2`;
   for(const image of ['mecraft-launcher.exe','medoc-1.0.5.exe']){
     await run('reg.exe',['add',policy+'\\AdditionalBrowserArguments','/v',image,'/t','REG_SZ','/d','--remote-debugging-port='+port,'/f'],{windowsHide:true,timeout:10000});
     await run('reg.exe',['add',policy+'\\UserDataFolder','/v',image,'/t','REG_SZ','/d',profileDir,'/f'],{windowsHide:true,timeout:10000});
   }
   delete env.WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS;
   delete env.WEBVIEW2_USER_DATA_FOLDER;
 }

 if(offline){
   const dead=await freePort();
   env.WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS+=` --proxy-server=http://127.0.0.1:${dead} --proxy-bypass-list=tauri.localhost;localhost;127.0.0.1`;
   env.HTTPS_PROXY=env.HTTP_PROXY=env.ALL_PROXY=`http://127.0.0.1:${dead}`;
   env.NO_PROXY='tauri.localhost,localhost,127.0.0.1';
 }
 const child=spawn(exe,[],{cwd:path.dirname(exe),env,stdio:'ignore',windowsHide:true});
 const exit=new Promise(r=>child.once('exit',r));
 const list=async()=> (await (await fetch('http://127.0.0.1:'+port+'/json/list')).json()).filter(x=>x.type==='page'&&x.url!=='about:blank');
 const apps=path.join(appdata,'meCraft','apps');
 try {
   const page=await waitFor(async()=> (await list())[0],'Launcher WebView',60000);
   const ui=await connect(page);
   await waitFor(()=>ui.evaluate('!!window.__TAURI_INTERNALS__ && !!document.querySelector("#app").firstElementChild'),'Launcher UI');
   return {ui,port,qa,apps,list,child,close:async()=>{ui.close();child.kill();await Promise.race([exit,sleep(2000)]);}};
 } catch(e){child.kill();throw e;}
}

const crypto=require('node:crypto');
const {execFile}=require('node:child_process');const run=require('node:util').promisify(execFile);
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const hashFile=p=>fs.readFile(p).then(sha);
const mark='ทดสอบเก็บเอกสารหลังอัปเดต';
const managed='.ws-managed-card';
const selector=action=>managed+' [data-medoc-action="'+action+'"]';
const status=a=>a.ui.evaluate("window.__TAURI_INTERNALS__.invoke('check_app_status',{appId:'medocs'})");
const display=a=>a.ui.evaluate("document.querySelector('.ws-managed-card')?.innerText");
async function ready(a,action){
 await waitFor(()=>a.ui.evaluate('!!document.querySelector('+JSON.stringify(selector(action)+':not([disabled])')+')'),'library '+action,22000);
}
async function click(a,action){await ready(a,action);return a.ui.evaluate('document.querySelector('+JSON.stringify(selector(action))+').click()');}
async function closeOwned(a,doc=null){
 doc?.close();
 const exe=(await status(a)).exePath;
 if(!exe)return;
 assert.ok(path.resolve(exe).toLowerCase().startsWith(path.resolve(a.apps).toLowerCase()+path.sep));
 const command=`$p=[Environment]::GetEnvironmentVariable('MECRAFT_QA_CHILD_EXE'); Get-Process -Name ([IO.Path]::GetFileNameWithoutExtension($p)) -ErrorAction SilentlyContinue | Where-Object Path -eq $p | ForEach-Object { [void]$_.CloseMainWindow() }; exit 0`;
 await run('powershell.exe',['-NoProfile','-Command',command],{windowsHide:true,env:{...process.env,MECRAFT_QA_CHILD_EXE:exe},timeout:12000});
 await waitFor(async()=> (await a.list()).every(x=>x.id===a.ui.id),'child window closes');
 const processCheck=`$p=[Environment]::GetEnvironmentVariable('MECRAFT_QA_CHILD_EXE'); if(Get-Process -Name ([IO.Path]::GetFileNameWithoutExtension($p)) -ErrorAction SilentlyContinue | Where-Object Path -eq $p){exit 1}; exit 0`;
 await waitFor(async()=>run('powershell.exe',['-NoProfile','-Command',processCheck],{windowsHide:true,env:{...process.env,MECRAFT_QA_CHILD_EXE:exe},timeout:8000}).then(()=>true,()=>false),'owned meDocs process fully exits',30000);

}
async function openUsingLibrary(a,newVersion){
 const before=new Set((await a.list()).map(x=>x.id));
 await click(a,'open');
 const target=await waitFor(async()=> (await a.list()).find(x=>!before.has(x.id)),'launched actual meDocs window');
 const editor=await connect(target);
 await waitFor(()=>editor.evaluate('!!document.querySelector('+JSON.stringify(newVersion?'#medoc-paper-page':'#medoc-textarea')+')'),'native document editor');
 return editor;
}
async function verifyInstalled(a,channel){
 const value=await waitFor(async()=>{const s=await status(a);return s.installed&&s.version===channel.version&&s;},'version '+channel.version,130000);
 assert.ok(path.resolve(value.exePath).toLowerCase().startsWith(path.resolve(a.apps).toLowerCase()+path.sep),'isolated app path');
 assert.equal(await hashFile(value.exePath),channel.sha256);
 await ready(a,'open');
 return value;
}
async function importDoc(editor,file,add=false){
 await editor.send('DOM.enable');
 const {root}=await editor.send('DOM.getDocument');
 const {nodeId}=await editor.send('DOM.querySelector',{nodeId:root.nodeId,selector:'#medoc-hidden-file-input'});
 assert.ok(nodeId);
 await editor.send('DOM.setFileInputFiles',{nodeId,files:[file]});
 await waitFor(()=>editor.evaluate("document.querySelector('#safe-import-modal')?.hidden===false"),'import confirmation');
 await editor.evaluate("document.querySelector('#btn-import-confirm').click()");
 await waitFor(()=>editor.evaluate("document.querySelector('#medoc-paper-page')?.innerText.includes('BODY-BETA')"),'DOCX rendered');
 if(add){
  await editor.evaluate("(()=>{const page=document.querySelector('#medoc-paper-page');const p=[...page.querySelectorAll('p')].find(x=>x.textContent.includes('BODY-ALPHA'));page.focus();const r=document.createRange();r.selectNodeContents(p);r.collapse(false);const s=getSelection();s.removeAllRanges();s.addRange(r);if(!document.execCommand('insertText',false,"+JSON.stringify(mark)+"))throw Error('edit failed');})()");
  await waitFor(()=>editor.evaluate("JSON.parse(localStorage.getItem('medocs_vault_documents')||'[]').some(x=>x.name==='Recovery-QA.docx'&&x.content.includes("+JSON.stringify(mark)+"))"),'DOCX persisted in vault');
 }
}
async function reopenStored(editor){
 await editor.evaluate("document.querySelector('#tab-files').click()");
 const id=await editor.evaluate("JSON.parse(localStorage.getItem('medocs_vault_documents')||'[]').find(x=>x.name==='Recovery-QA.docx'&&x.content.includes("+JSON.stringify(mark)+"))?.id");
 assert.ok(id,'exact edited DOCX remains in vault');
 await editor.evaluate("(()=>{const row=[...document.querySelectorAll('.medoc-doc-list-item')].find(x=>x.dataset.docId==="+JSON.stringify(id)+");if(!row)throw Error('saved document absent');row.querySelector('.medoc-doc-open').click()})()");
 await waitFor(()=>editor.evaluate("document.querySelector('#medoc-paper-page')?.innerText.includes("+JSON.stringify(mark)+")&&document.querySelector('#medoc-paper-page')?.innerText.includes('BODY-BETA')"),'previously saved DOCX reopened');
}



async function setup(exe, expected) {
 const installer=path.join(process.env.LOCALAPPDATA,'meCraft','mecraft-launcher.exe');
 await run('powershell.exe',['-NoProfile','-Command',"$p=Start-Process -FilePath $env:MECRAFT_QA_INSTALLER -ArgumentList '/S' -PassThru -Wait; exit $p.ExitCode"],{
  env:{...process.env,MECRAFT_QA_INSTALLER:exe},timeout:180000,windowsHide:true
 });
 const {stdout}=await run('powershell.exe',['-NoProfile','-Command',"(Get-Item -LiteralPath $env:MECRAFT_QA_INSTALLED).VersionInfo.ProductVersion"],{
  env:{...process.env,MECRAFT_QA_INSTALLED:installer},timeout:15000,windowsHide:true
 });
 assert.match(stdout.trim(),expected);
 console.log('PASS Windows setup installed '+stdout.trim()+' to the per-user Launcher path');
 return installer;
}

async function createFixture(file) {
 const zip=new (require('jszip'))();
 zip.file('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
 zip.file('_rels/.rels','<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
 zip.file('word/document.xml','<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>BODY-ALPHA</w:t></w:r></w:p><w:p><w:r><w:t>BODY-BETA</w:t></w:r></w:p><w:sectPr/></w:body></w:document>');
 await fs.writeFile(file,await zip.generateAsync({type:'nodebuffer'}));
}

const vaultId=editor=>editor.evaluate("JSON.parse(localStorage.getItem('medocs_vault_documents')).find(x=>x.name==='Recovery-QA.docx'&&x.content.includes("+JSON.stringify(mark)+")).id");
async function checkManualUpdate(a) {
 const url='https://mecrafts.vercel.app/catalog/v2.json';
 const fixture=await fetch(url).then(response=>{assert.ok(response.ok);return response.json();});
 const item=fixture.products.find(product=>product.id==='mecraft').channels.find(channel=>channel.platform==='windows'&&channel.stability==='stable'&&!channel.launcherManaged);
 assert.ok(item);
 const check='#ws-btn-check-update-vault';
 const page='https://mecrafts.vercel.app/downloads/';
 await a.ui.evaluate(`document.querySelector('[data-ws-view="vault"]').click()`);
 await waitFor(()=>a.ui.evaluate(`!!document.querySelector('${check}')`),'manual update settings');
 let checks=0;
 a.ui.on('Fetch.requestPaused',async event=>{
   checks++;
   await a.ui.send('Fetch.fulfillRequest',{requestId:event.requestId,responseCode:200,responseHeaders:[{name:'Content-Type',value:'application/json'},{name:'Access-Control-Allow-Origin',value:'*'},{name:'Cache-Control',value:'no-store'}],body:Buffer.from(JSON.stringify(fixture)).toString('base64')});
 });
 const syntheticVersion='99.14';
 item.version=syntheticVersion;
 item.url='https://github.com/methastrategy/meCraft/releases/download/qa-99.14/meCraft_99.14_x64-setup.exe';
 await a.ui.send('Fetch.enable',{patterns:[{urlPattern:url+'*',requestStage:'Request'}]});
 await sleep(1000);
 assert.equal(checks,0);
 assert.equal(await a.ui.evaluate("!!document.querySelector('#update-modal-overlay')"),false);
 await a.ui.evaluate(`document.querySelector('${check}').click()`);
 await waitFor(()=>a.ui.evaluate("document.querySelector('.version-val.latest')?.textContent==='v99.14'"),'test version shown only after user checks');
 assert.equal(checks,1);
 assert.equal(await a.ui.evaluate("document.querySelector('.version-val.current').textContent"),'v1.14');
 assert.equal(await a.ui.evaluate("document.querySelector('#btn-update-now').href"),page);
 await a.ui.evaluate(`(()=>{const run=window.fetch.bind(window);window.qaUpdateCalls=[];window.qaBrowserCalls=[];window.fetch=function(input,opts){const command=new URL(input,location.href).pathname.slice(1);if(command==='update_launcher'||command==='open_browser_url'){window.qaUpdateCalls.push([command,JSON.parse(opts.body)]);return Promise.resolve(new Response('null',{headers:{'Tauri-Response':'ok','Content-Type':'application/json'}}));}return run(input,opts);};const ipc=window.chrome?.webview;
    if(ipc?.postMessage){const send=ipc.postMessage.bind(ipc);ipc.postMessage=function(raw){
      const message=JSON.parse(raw);
      if(message.cmd==='open_browser_url'||message.cmd==='update_launcher'){
        window.qaUpdateCalls.push([message.cmd,message.payload]);
        window.__TAURI_INTERNALS__.runCallback(message.callback,null);
        return;
      }
      return send(raw);
    };}window.open=url=>window.qaBrowserCalls.push(url);const link=document.querySelector('#btn-update-now');const ev=new MouseEvent('click',{bubbles:true,cancelable:true});window.qaClickResult=link.dispatchEvent(ev);})()`);
 await waitFor(()=>a.ui.evaluate("window.qaUpdateCalls.length||window.qaBrowserCalls.length"),'download link handoff');
 const calls=await a.ui.evaluate("({tauri:window.qaUpdateCalls,browser:window.qaBrowserCalls, fetch: window.fetch.toString().slice(0,90), post: window.chrome?.webview?.postMessage?.toString().slice(0,90)})");
 assert.ok(calls.tauri.some(([command,args])=>command==='open_browser_url'&&args.url===page)||calls.browser.includes(page));
 assert.equal(calls.tauri.some(([command])=>command==='update_launcher'),false);
 console.log('PASS manual check showed a synthetic newer version only after clicking, then handed off to the official download page without an install request');
}

(async()=>{
 const [old, latest, extractedOld, extractedLatest]=process.argv.slice(2);
 const root=await fs.mkdtemp(path.join(require('node:os').tmpdir(),'mecraft-upgrade-qa-'));
 if(old==='--manual-only'){
   const a=await launch(root,'manual-only',false,latest);
   try{await checkManualUpdate(a);}finally{await a.close();}
   return;
 }
 const file=path.join(root,'Recovery-QA.docx');
 await createFixture(file);
 const original=await hashFile(file);
 const channel={version:'1.0.5',sha256:'4f881c3fa2a0b8669c574246b46e0d96a7947e8aca4e2ed076f36b33b8b948ca'};
 assert.equal(await hashFile(old),'ba19fda74f8c978abd6a04b868aac4a0b1cc79622a109d191fbc668e1fe52a32');
 if(!extractedOld) assert.equal(process.env.GITHUB_ACTIONS,'true','native installation is reserved for the disposable Windows runner');
 const installed=extractedOld || await setup(old,/^1[.]0[.]13(?:[.]0)?$/);
 const first=await launch(root,'same-user',false,installed,!extractedOld);
 let firstDoc;
 let id;
 try {
   await click(first,'install');
   await verifyInstalled(first,channel);
   firstDoc=await openUsingLibrary(first,true);
   await importDoc(firstDoc,file,true);
   id=await vaultId(firstDoc);
   console.log('PASS 1.0.13 installed meDocs, opened the fixture and saved its Thai edit');
 } finally {
   try{if(firstDoc) await closeOwned(first,firstDoc);}finally{await first.close();}
 }
 const upgraded=extractedLatest || await setup(latest,/^1[.]14[.]0(?:[.]0)?$/);
 if(!extractedOld) assert.equal(upgraded,installed,'upgraded the same install path');
 const second=await launch(root,'same-user',false,upgraded,!extractedOld);
 let secondDoc;
 try {
   await verifyInstalled(second,channel);
   secondDoc=await openUsingLibrary(second,true);
   await reopenStored(secondDoc);
   assert.equal(await vaultId(secondDoc),id);
   assert.equal(await hashFile(file),original);
   console.log('PASS 1.14 opened the exact same saved DOCX with its Thai edit and the original file hash is unchanged');
   await closeOwned(second,secondDoc);
   secondDoc=null;
   await checkManualUpdate(second);
 } finally {
   try{if(secondDoc) await closeOwned(second,secondDoc);}finally{await second.close();}
 }
})().catch(error=>{console.error(error);process.exitCode=1;});
