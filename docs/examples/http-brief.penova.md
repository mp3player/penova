---
title: 输入网址后发生了什么？
aspectRatio: 16:9
subtitles: auto
---

=== scene ===
title: 找到服务器
theme: chalkboard
layout: flow-horizontal
camera: auto-follow
pacing: natural
transition: crossfade
---
[root#url] 输入网址 | 浏览器读取域名 {icon: browser, color: yellow, pause: 1650, say: "按下回车，浏览器先从网址中读出域名。"}
[step#dns] 查询 DNS | 获取 IP 地址 {color: cyan, pause: 1650, say: "没有缓存时，浏览器需要查询域名对应的 IP 地址。"}
[step#server] 连接服务器 | 建立安全连接 {icon: server, color: white, pause: 1650, say: "有了地址，浏览器就能尝试与服务器建立安全连接。"}
#url -> #dns : 域名
#dns -> #server : 地址

=== scene ===
title: 从请求到页面
theme: chalkboard
layout: flow-horizontal
camera: auto-follow
pacing: natural
---
[root#request] 发送请求 | GET / {color: white, pause: 1650, say: "浏览器发出 HTTP 请求，告诉服务器要访问哪个页面。"}
[step#html] 收到响应 | HTML 文档 {color: cyan, pause: 1650, say: "服务器返回响应，里面可以包含网页的 HTML 文档。"}
[highlight#page] 绘制页面 | 排版与绘制 {shape: underline, color: yellow, pause: 1650, say: "浏览器解析文档，加载资源，计算布局，再把页面画出来。"}
#request -> #html
#html -> #page
[node:annotate#mark] PageMark {target: "#page", style: circle, color: yellow, pause: 800}
