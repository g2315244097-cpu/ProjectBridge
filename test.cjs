const fs=require('node:fs');
async function test(core){
 const id='g-p-'+'a'.repeat(32), path='/g/'+id+'/project', origin='https://chatgpt.com'
 const option={getClientRects:()=>[1]},location={origin,pathname:path}
 let clicks=0,attached=false
 const button={...option,dataset:{testid:'send-button'},getAttribute:()=>null,click(){clicks++;location.pathname='/g/'+id+'-sample/c/demo'}}
 const form={querySelector:()=>attached,querySelectorAll:()=>[button]}
 const edit={...option,innerText:'',focus(){document.activeElement=this},closest:()=>form}
 const document={execCommand:(a,b,c)=>edit.innerText=c,querySelectorAll:s=>s==='main h1'?[{...option,innerText:'Demo'}]:s==='[role=dialog]'?[]:[edit]}
 const {parseProject,deliver}=Function('document','location','setTimeout',core+';return {parseProject,deliver}')(document,location,f=>f())
 const check=x=>{if(!x)throw Error('test failed')}
 check(parseProject(origin+path)===id&&!parseProject(origin+'.evil.test'+path)&&!parseProject(origin+path+'?leak=1'))
 const run=(n='Demo',s=true)=>deliver(id,n,'Hello',s)
 await run('Other');check(!edit.innerText)
 edit.innerText='draft';await run();check(edit.innerText==='draft')
 edit.innerText='';attached=true;await run();check(!edit.innerText)
 attached=false;await run('Demo',false);check(!clicks&&edit.innerText==='Hello')
 edit.innerText='';check((await run()).includes('已创建')&&clicks===1)
 await run();check(clicks===1)
 return 'PASS URL, mismatch, draft, attachment, preview, single click, navigation and duplicate guard'
}
test(fs.readFileSync(__dirname+'/core.js','utf8')).then(console.log)
