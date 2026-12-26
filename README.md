# ProjectBridge · 项目接力 0.2.0

Experimental Chrome / Edge extension. Open a project in a fresh tab and prepare or send a single message. No API key, external analytics or background scanning. Not affiliated with OpenAI.

## 试用
将扩展文件放入独立文件夹，在 Chrome 或 Edge 的扩展管理页开启开发者模式，选择“加载已解压的扩展程序”，选中包含 manifest.json 的文件夹。先在相同浏览器登录 ChatGPT。点击扩展图标，填写项目标题和主页链接，可保存快捷方式。首次使用先测试“只填入草稿”。选择项目、填写正文后，点击“新建对话并发送一次”会直接提交，可能产生用量。返回面板查看结果。

## 权限和限制
仅申请 scripting 与 https://chatgpt.com/* 访问权。在用户操作后检查新标签页的可见表单及发送结果。快捷方式在扩展本地保存，正文不写入扩展存储；目标网站可能保存草稿或将消息展示给共享项目成员。不要输入敏感信息。依赖网页结构，页面改版、账户切换或未登录时可能失败。提交状态未知时先查看最近聊天。本扩展不自动重试，不直接控制桌面 App。原版 index.html 可独立使用。

## 测试
node test.cjs 运行模拟检查。真实账户回归需用独立测试项目，核实目标项目、草稿保护、一次发送、刷新无重复消息和原聊天保留。


## 版本说明

0.2.0 Beta 新增浏览器扩展，仓库原有的桌面助手工作流仍是独立组件，版本号单独维护。使用 MIT 许可证。

## Quick start

Extract the archive. From Chrome or Edge extensions, enable developer mode and load the folder containing manifest.json. Sign in to ChatGPT in the same browser. Click the extension icon, enter the exact project title and its homepage URL, then add a task. Use draft mode first. The send button submits the message once. If confirmation is missing, check the project before retrying. Project members may see your message. No conversation history is imported.
