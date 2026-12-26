function parseProject(raw){
 const m=/^https:\/\/chatgpt\.com\/g\/(g-p-[a-f0-9]{32})(?:-[a-zA-Z0-9_-]+)?\/project\/?$/.exec(raw.trim())
 return m?m[1]:null
}

async function deliver(id,name,body,send){
 const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))
 const visible=e=>!!e.getClientRects().length
 const all=(root,query)=>Array.from(root.querySelectorAll(query)).filter(visible)
 const norm=s=>s.replace(/\s+/g,' ').trim()
 const right=()=>location.origin==='https://chatgpt.com'&&new RegExp('^/g/'+id+'(?:-[\\w-]+)?/project/?$').test(location.pathname)&&all(document,'main h1').some(h=>norm(h.innerText)===norm(name))
 const editors=()=>all(document,'main form [contenteditable="true"],main form textarea')
 const read=e=>norm(e.value??e.innerText)
 const blocked=f=>f.querySelector('[data-testid*="attachment"],[data-testid*="file-preview"],[aria-label^="Remove file"],[aria-label^="移除文件"]')||all(document,'[role=dialog]').length
 for(let i=0;i<80&&(!right()||editors().length!==1);i++)await sleep(150)
 if(!right()||editors().length!==1)return '未匹配到项目主页和唯一输入框。请核对登录、项目名和链接。'
 const e=editors()[0], f=e.closest('form')
 if(read(e)||blocked(f))return '发现草稿、附件或弹窗，已停止。'
 await sleep(350)
 if(!right()||editors().length!==1||editors()[0]!==e||read(e)||blocked(f))return '页面或草稿已变化，已停止。'
 e.focus()
 if(!right()||read(e)||blocked(f))return '页面已变更，未写入。'
 if(e.tagName==='TEXTAREA'){
  Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(e,body)
  e.dispatchEvent(new Event('input',{bubbles:true}))
 }else{
  if(document.activeElement!==e)return '未聚焦目标输入框，未写入。'
  document.execCommand('insertText',false,body)
 }
 for(let i=0;i<40;i++){
  await sleep(150)
  if(!right()||editors().length!==1||editors()[0]!==e||blocked(f)||read(e)!==norm(body))return '正文或页面未通过核对，未发送。'
  if(!send)return '已填入草稿，请在项目页检查后发送。'
  const buttons=all(f,'button').filter(b=>!b.disabled&&b.getAttribute('aria-disabled')!=='true'&&(b.dataset.testid==='send-button'||/^(发送|发送提示|Send|Send prompt)$/i.test(b.getAttribute('aria-label')||'')))
  if(buttons.length!==1)continue
  buttons[0].click()
  for(let j=0;j<60;j++){
   await sleep(200)
   if(new RegExp('^/g/'+id+'(?:-[\\w-]+)?/c/[a-zA-Z0-9-]+/?$').test(location.pathname)&&all(document,'[data-message-author-role="user"]').some(x=>norm(x.innerText)===norm(body)))return '新对话已创建，已核对项目和首条消息。'
  }
  return '已点击一次发送，未确认结果。请先检查目标项目，避免重发。'
 }
 return '未识别发送按钮，请在项目页检查草稿。'
}
