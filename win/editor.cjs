const L=require('./lib.cjs'),fs=require('node:fs'),path=require('node:path');const PS=path.join(L.SR,'System32\\WindowsPowerShell\\v1.0\\powershell.exe');const sleep=ms=>new Promise(r=>setTimeout(r,ms))
const ps=async c=>{const r=await L.run(PS,['-NoProfile','-Command',c]);return r.o.trim()}
;(async()=>{const d=path.join(L.W,'ed it');fs.mkdirSync(d,{recursive:true});const cap=path.join(d,'cap.js'),rec=path.join(d,'rec.json')
 fs.writeFileSync(cap,`require('fs').writeFileSync(${JSON.stringify(rec)},JSON.stringify({argv:process.argv.slice(2),pid:process.pid}));setTimeout(()=>{},2500)`)
 const cmdf=path.join(d,'my editor.cmd');fs.writeFileSync(cmdf,`@echo off\r\n"${process.execPath}" "${cap}" %*\r\n`)
 const file=path.join(d,'some file.txt');fs.writeFileSync(file,'x');const charmap=path.join(L.SR,'System32\\charmap.exe')
 console.log('charmap already running:',await ps('@(Get-Process charmap -EA 0).Count'))
 for(const tree of (process.argv[2]??'main,p69614,m69614').split(','))for(const [name,cmd,target] of [['gui exe',charmap,file],['cmd launcher',cmdf,file],['console exe',process.execPath,cap]]){
  const m=require(path.join(L.ROOT,'out',tree+'-editor.cjs'));fs.rmSync(rec,{force:true});const out=path.join(L.W,`mon-${tree}-${name.replace(' ','')}.json`);for(const f of [out,out+'.ready'])fs.rmSync(f,{force:true})
  const mon=L.run(PS,['-NoProfile','-ExecutionPolicy','Bypass','-File',path.join(__dirname,'winmon.ps1'),'-Out',out,'-Ms','3500']);while(!fs.existsSync(out+'.ready'))await sleep(50)
  const spec=m.resolveExternalEditorLaunchSpec(cmd,target);await m.launchExternalEditor(spec);await sleep(1800)
  const kids=JSON.parse(await ps(`ConvertTo-Json -Compress -InputObject @(Get-CimInstance Win32_Process -Filter "ParentProcessId=${process.pid}" | ?{$_.Name -ne 'powershell.exe'} | %{ [pscustomobject]@{id=$_.ProcessId;n=$_.Name;h=[long](Get-Process -Id $_.ProcessId -EA 0).MainWindowHandle;s=$_.SessionId} })`)||'[]')
  if(name==='gui exe')for(const k of kids.filter(k=>k.n==='charmap.exe'))process.kill(k.id)
  await mon;const r=JSON.parse(fs.readFileSync(out,'utf8'));let g=null;try{g=JSON.parse(fs.readFileSync(rec,'utf8'))}catch{}
  const ids=new Set(kids.map(k=>k.id));if(g)ids.add(g.pid)
  const con=r.new.filter(x=>/Console|CASCADIA|Pseudo/i.test(x.w)||ids.has(Number(x.w.split('|')[1])))
  console.log(`${tree} | ${name} | hideWindowsConsole=${spec.hideWindowsConsole} kind=${spec.kind} | children ${kids.map(k=>`${k.n} hwnd=${k.h} session=${k.s}`).join(', ')||'none'} | new visible windows (${r.polls} polls): ${con.map(x=>`${x.name}:${x.w.split('|')[2]}@${x.at}ms`).join(', ')||'none'} | argv ${g?JSON.stringify(g.argv.map(a=>path.basename(a))):'-'}`);await sleep(1000)}
 console.log('charmap left:',await ps('@(Get-Process charmap -EA 0).Count'))
})().catch(e=>{console.error(e);process.exit(1)})
