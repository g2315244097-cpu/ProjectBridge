const $=id=>document.getElementById(id)
const show=t=>$('status').textContent=t
const value=id=>$(id).value.trim()
const list=$('projects')
let projects=[]
try{
 const saved=JSON.parse(localStorage.getItem('projects')||'[]')
 projects=saved.filter(p=>typeof p?.name==='string' && typeof p.url==='string' && parseProject(p.url))
}catch{show('无法读取已有快捷方式，请重新填写目标。')}
function refresh(id=''){
 list.replaceChildren(new Option('输入其他项目',''))
 for(const p of projects)list.add(new Option(p.name,parseProject(p.url)))
 list.value=id
 list.onchange()
}
list.onchange=()=>{
 const item=projects.find(p=>parseProject(p.url)===list.value)
 $('name').value=item?.name||''
 $('url').value=item?.url||''
 $('remove').disabled=!item
}
refresh()
$('save').onclick=()=>{
 const name=value('name'),url=value('url'),id=parseProject(url)
 if(!id||!name)return show('请核对名称和项目主页链接。')
 projects=projects.filter(p=>parseProject(p.url)!==id).concat({name,url})
 localStorage.setItem('projects',JSON.stringify(projects))
 refresh(id);show('已保存项目，正文不会随快捷方式保存。')
}
$('remove').onclick=()=>{
 projects=projects.filter(p=>parseProject(p.url)!==list.value)
 localStorage.setItem('projects',JSON.stringify(projects))
 refresh();show('已移除快捷方式。')
}
let busy=false
async function run(send){
 if(busy)return
 const name=value('name'),url=value('url'),id=parseProject(url),body=value('body')
 if(list.value && !projects.some(p=>parseProject(p.url)===list.value&&p.name===name&&p.url===url))
  return show('目标已修改，请先保存或切换到“输入其他项目”。')
 if(!name||!id||!body)return show('请填写项目名、项目主页链接和正文。')
 busy=true
 document.querySelectorAll('input,textarea,select,button:not(#reset)').forEach(e=>e.disabled=true)
 show('正在打开项目，请勿重复提交。')
 try{
  const tab=await chrome.tabs.create({url})
  let ready=false
  for(let n=0;n<150;n++){
   await new Promise(r=>setTimeout(r,200))
   const current=await chrome.tabs.get(tab.id)
   if(current.status==='complete'&&current.url&&parseProject(current.url)===id){ready=true;break}
  }
  if(!ready)return show('项目尚未就绪。请核对登录及项目链接。')
  const [response]=await chrome.scripting.executeScript({target:{tabId:tab.id},func:deliver,args:[id,name,body,send]})
  show(response?.result||'未能确认结果，请核对项目最近对话。')
  if(response?.result?.startsWith('新对话已创建')){
   const result=await chrome.tabs.get(tab.id)
   if(result.url && new RegExp('^https://chatgpt[.]com/g/'+id+'(?:-[a-zA-Z0-9_-]+)?/c/[a-zA-Z0-9-]+/?$').test(result.url)){
    const link=document.createElement('a')
    link.href=result.url
    link.textContent=' 打开新对话'
    link.target='_blank'
    link.rel='noopener noreferrer'
    $('status').append(link)
   }
  }
 }catch{show('连接中断或未获访问权限，请检查项目记录后再决定是否重试。')}
 finally{$('reset').hidden=false}
}
$('send').onclick=()=>run(true)
$('draft').onclick=()=>run(false)
$('reset').onclick=()=>{ $('body').value=''; location.reload() }
