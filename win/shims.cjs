// real npm shims for stand-in agents; bin/ps1 keeps .ps1+.cmd, bin/cmd keeps .cmd only, bin/exe holds a compiled argv printer
const L=require('./lib.cjs'),fs=require('node:fs'),path=require('node:path')
const AG=['gemini','copilot','devin','opencode','opencode2','pi','omp','droid','cursor-agent','grok']
module.exports=async()=>{const b=path.join(L.W,'bin');if(fs.existsSync(path.join(b,'ok')))return b
 const pkg=path.join(L.W,'standin');fs.mkdirSync(pkg,{recursive:true});fs.copyFileSync(path.join(__dirname,'argv.js'),path.join(pkg,'argv.js'))
 fs.writeFileSync(path.join(pkg,'argv.js'),'#!/usr/bin/env node\n'+fs.readFileSync(path.join(pkg,'argv.js')))
 fs.writeFileSync(path.join(pkg,'package.json'),JSON.stringify({name:'bbv-standin',version:'1.0.0',bin:Object.fromEntries(AG.map(a=>[a,'argv.js']))}))
 const env=L.cleanEnv(L.home('npm'),[L.NODEDIR]);const npm=path.join(L.NODEDIR,'node_modules/npm/bin/npm-cli.js')
 for(const v of ['ps1','cmd']){const r=await L.run(L.NODE,[npm,'install','-g','--offline','--install-links','--prefix',path.join(b,v),pkg],{env,cwd:L.W});if(r.code)throw new Error(r.o+r.e)}
 for(const f of fs.readdirSync(path.join(b,'cmd')))if(f.endsWith('.ps1'))fs.unlinkSync(path.join(b,'cmd',f))
 const exe=path.join(L.W,'argv.exe');if(fs.existsSync(exe)){fs.mkdirSync(path.join(b,'exe'),{recursive:true});for(const a of AG)fs.linkSync(exe,path.join(b,'exe',a+'.exe'))}
 fs.writeFileSync(path.join(b,'ok'),'');return b}
