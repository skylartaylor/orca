// args: <node22 dir> <node24.16 dir> <node24 newest dir>
const L=require('./lib.cjs'),fs=require('node:fs'),path=require('node:path')
const [n22,n2416,n24new]=process.argv.slice(2);const base=path.join(L.W,'upd');const h=L.home('upd')
const npmCli=d=>path.join(d,'node_modules/npm/bin/npm-cli.js');const ver=d=>{try{return JSON.parse(fs.readFileSync(path.join(d,'node_modules/@deepseek-ai/dsh/package.json'))).version}catch{return null}}
const list=d=>{const o=[];const w=(p,k)=>{if(k>3)return;for(const e of fs.readdirSync(p,{withFileTypes:true})){const f=path.join(p,e.name);const s=fs.statSync(f);o.push(path.relative(d,f)+':'+(e.isDirectory()?'d':s.size+':'+s.mtimeMs));if(e.isDirectory()&&!e.isSymbolicLink())w(f,k+1)}};if(fs.existsSync(d))w(d,0);return o.sort()}
const diff=(a,b)=>[...b.filter(x=>!a.includes(x)).map(x=>'+'+x.split(':')[0]),...a.filter(x=>!b.includes(x)).map(x=>'-'+x.split(':')[0])]
globalThis.__userData=path.join(h,'orca')
const realNpm=[path.join(process.env.APPDATA??'','npm'),L.NODEDIR];const before=realNpm.map(list)
;(async()=>{fs.mkdirSync(base,{recursive:true})
 for(const tree of ['main','p79376'])for(const sh of ['cmd','ps51']){if(tree==='main'&&sh==='ps51')continue
  const root=path.join(base,`${tree}-${sh}`);const prefix=path.join(root,'First Last','npm'),other=path.join(root,'nodejs');fs.mkdirSync(prefix,{recursive:true});fs.cpSync(n22,other,{recursive:true})
  const env=L.cleanEnv(h,[other,prefix]);
  const i=await L.run(path.join(n2416,'node.exe'),[npmCli(n2416),'install','-g','--ignore-scripts','--prefix',prefix,'@deepseek-ai/dsh@0.2.2-rc.5'],{env,cwd:root,ms:300000});if(i.code)throw new Error(i.o+i.e)
  fs.copyFileSync(path.join(n24new,'node.exe'),path.join(prefix,'node.exe'))
  globalThis.__launchEnv=env;const u=require(path.join(L.ROOT,'out',tree+'-update.cjs'));const cli=await u.findOwnAgentCli('dsh',{})
  const v=await u.readAgentCliVersion({program:cli.program,cwd:root,env}).catch(e=>String(e));const cmd=u.agentCliUpdateCommand(cli,u.updatePlan('dsh',cli,'0.2.2-rc.5'))
  console.log(`== ${tree} ${sh}\n found ${path.relative(root,cli.program)} (${JSON.stringify(v?.version??v)}) prefix=${cli.windowsNpmPrefix?path.relative(root,cli.windowsNpmPrefix):'none'}\n shown: ${cmd.replaceAll(root,'<root>')}`)
  const b4=[list(prefix),list(other)]
  const r=sh==='cmd'?await L.run(path.join(L.SR,'System32\\cmd.exe'),['/d','/s','/c',`"${cmd}"`],{env,cwd:h,windowsVerbatimArguments:true,ms:300000}):await L.run(path.join(L.SR,'System32\\WindowsPowerShell\\v1.0\\powershell.exe'),['-NoProfile','-ExecutionPolicy','Bypass','-EncodedCommand',Buffer.from(cmd,'utf16le').toString('base64')],{env,cwd:h,ms:300000})
  console.log(` exit ${r.code}; own copy now ${ver(prefix)}; second copy in PATH's npm folder: ${ver(other)}; EBADENGINE ${/EBADENGINE/.test(r.e+r.o)}`)
  console.log(' prefix top-level:',fs.readdirSync(prefix).join(' '));console.log(' changes in PATH npm folder:',diff(b4[1],list(other)).slice(0,8).join(' ')||'none');if(r.code)console.log((r.e+r.o).slice(0,500))
  const cli2=await u.findOwnAgentCli('dsh',{});console.log(' a new chat would now run:',path.relative(root,cli2.program))
  fs.rmSync(root,{recursive:true,force:true,maxRetries:5})}
 console.log('== Node filter (latest published release, real registry)')
 for(const tree of ['main','p79376'])for(const [name,beside,pathNode] of [['22.17.1 beside',n22,n24new],['24.16.0 beside',n2416,n24new],['newest 24 beside, 22 on PATH',n24new,n22],['none beside, 22 on PATH',null,n22],['none beside, newest 24 on PATH',null,n24new]]){
  const root=fs.mkdtempSync(path.join(base,'nf-'));const prefix=path.join(root,'npm');const pk=path.join(prefix,'node_modules/@deepseek-ai/dsh/lib');fs.mkdirSync(pk,{recursive:true});
  fs.writeFileSync(path.join(pk,'..','package.json'),'{"name":"@deepseek-ai/dsh","version":"0.2.2-rc.5"}');fs.writeFileSync(path.join(pk,'bin.js'),'console.log("0.2.2-rc.5")')
  fs.writeFileSync(path.join(prefix,'dsh.cmd'),globalThis.__shim??='@ECHO off\r\nGOTO start\r\n:find_dp0\r\nSET dp0=%~dp0\r\nEXIT /b\r\n:start\r\nSETLOCAL\r\nCALL :find_dp0\r\n\r\nIF EXIST "%dp0%\\node.exe" (\r\n  SET "_prog=%dp0%\\node.exe"\r\n) ELSE (\r\n  SET "_prog=node"\r\n  SET PATHEXT=%PATHEXT:;.JS;=;%\r\n)\r\n\r\nendLocal & goto #_undefined_# 2>NUL || title %COMSPEC% & "%_prog%"  "%dp0%\\node_modules\\@deepseek-ai\\dsh\\lib\\bin.js" %*\r\n')
  if(beside)fs.linkSync(path.join(beside,'node.exe'),path.join(prefix,'node.exe'))
  globalThis.__launchEnv=L.cleanEnv(h,[pathNode,prefix]);const u=require(path.join(L.ROOT,'out',tree+'-update.cjs'));const cli=await u.findOwnAgentCli('dsh',{});
  console.log(` ${tree} | ${name} | offered: ${await u.latestReleaseFor('dsh',cli,'0.2.2-rc.5')}`);fs.rmSync(root,{recursive:true,force:true,maxRetries:5})}
 console.log('real global npm folders changed:',realNpm.map((d,i)=>diff(before[i],list(d)).length).join(','))
})().catch(e=>{console.error(e);process.exit(1)})
