---
title: 输入网址后发生了什么？
aspectRatio: 9:16
subtitles: auto
---

=== scene ===
title: 先找到服务器
theme: chalkboard
font: xiaolai
layout: storyboard
camera: static-overview
hand: tip-only
pacing: crisp
transition: crossfade
---
[group#Start] Start {arrange: free, x: -18, y: 0, say: "从网址中读出域名。", pause: 1009}
  [text#host] example.org {x: -35, y: -133, size: 34, maxw: 950, bold: true, color: yellow}
  [text#path] /sky {x: 97, y: -133, size: 28, maxw: 950, bold: true, color: white}
  [node:sketch#mark] mark {svg: "M0 8 Q95 -2 204 6", x: -35, y: -107, w: 218, h: 40, color: yellow}
  [node:sketch#bar] bar {svg: "M22 0 L332 0 Q354 0 354 22 L354 60 Q354 82 332 82 L22 82 Q0 82 0 60 L0 22 Q0 0 22 0", x: -7, y: -133, w: 370, h: 96, color: white}
  [text#domain] 域名 {x: -35, y: -58, size: 26, maxw: 950, bold: true, color: yellow}
  [text#title] 根据这个域名查找对应地址 {x: 0, y: -267, size: 46, maxw: 300, bold: true, color: white}
[group#Result] Result {arrange: free, x: -18, y: 0, say: "无缓存就查 DNS 找 IP。", pause: 1154}
  [node:sketch#pointer] pointer {svg: "M9 0 Q15 52 11 94 M0 80 L11 94 L23 80", x: 0, y: 9, w: 45, h: 74, color: yellow}
  [text#dns] DNS 查询 {x: 85, y: 9, size: 23, maxw: 950, bold: true, color: white}
  [text#ip] 示例 IP 地址 {x: 0, y: 67, size: 22, maxw: 950, bold: true, color: white}
  [text#outcome] 192.0.2.8 {x: 0, y: 117, size: 51, maxw: 950, bold: true, color: yellow}

=== scene ===
title: 再发出请求
theme: chalkboard
font: xiaolai
layout: storyboard
camera: static-overview
hand: tip-only
pacing: crisp
transition: crossfade
---
[group#Start] Start {arrange: free, x: -18, y: 0, say: "先建立安全连接。", pause: 750}
  [text#title] 连接建立后请求新页面 {x: 0, y: -267, size: 46, maxw: 255, bold: true, color: white}
  [node:sketch#client] client {svg: "M9 0 L107 0 Q115 0 115 8 L115 64 Q115 72 106 72 L9 72 Q1 72 1 64 L1 9 Q1 1 9 0 M1 17 L115 17 M11 9 L14 9 M21 9 L24 9 M51 73 L47 85 L69 85 L65 73 M36 86 L80 86 M42 34 L32 43 L42 52 M75 34 L85 43 L75 52 M63 30 L53 56", x: -103, y: -131, w: 124, h: 122, color: white}
  [text#user] 浏览器 {x: -103, y: -66, size: 27, maxw: 950, bold: true, color: white}
  [node:sketch#server] server {svg: "M8 0 L98 0 Q105 0 105 6 L105 68 Q105 75 98 75 L8 75 Q0 75 0 68 L0 6 Q0 0 8 0 M1 25 L105 25 M1 50 L105 50 M12 13 L16 13 M12 38 L16 38 M12 63 L16 63 M62 13 L94 13 M62 38 L94 38 M62 63 L94 63", x: 103, y: 86, w: 124, h: 122, color: white}
  [text#serverName] 服务器 {x: 103, y: 147, size: 27, maxw: 950, bold: true, color: white}
  [node:sketch#lock] lock {svg: "M9 22 L9 13 C9 -5 34 -5 34 13 L34 22 M5 22 L39 22 Q42 22 42 26 L42 48 Q42 52 39 52 L5 52 Q1 52 1 48 L1 26 Q1 22 5 22 M21 33 L21 41", x: 8, y: -146, w: 47, h: 56, color: white}
  [text#protocol] HTTPS {x: 91, y: -146, size: 26, maxw: 950, bold: true, color: white}
[group#Result] Result {arrange: free, x: -18, y: 0, say: "再请求指定页面。", pause: 1700}
  [text#get] GET /sky {x: 77, y: -64, size: 36, maxw: 950, bold: true, color: yellow}
  [node:sketch#send] send {svg: "M0 0 C0 106 39 111 187 111 M162 94 L187 111 L162 127", x: -34, y: 50, w: 156, h: 120, color: yellow}

=== scene ===
title: 最后画出页面
theme: chalkboard
font: xiaolai
layout: storyboard
camera: static-overview
hand: tip-only
pacing: crisp
transition: crossfade
---
[group#Start] Start {arrange: free, x: -18, y: 0, say: "服务器发回 HTML。", pause: 750}
  [text#title] 读懂网页代码画出完整页面 {x: 0, y: -267, size: 46, maxw: 300, bold: true, color: white}
  [text#html] HTML {x: -125, y: -172, size: 27, maxw: 950, bold: true, color: white}
  [text#code] <h1>星空</h1> {x: 56, y: -172, size: 27, maxw: 950, bold: true, color: yellow}
  [node:sketch#page] page {svg: "M15 0 L313 0 Q328 0 328 15 L328 259 Q328 274 313 274 L15 274 Q0 274 0 259 L0 15 Q0 0 15 0", x: 0, y: 10, w: 344, h: 288, color: white}
  [node:sketch#toolbar] toolbar {svg: "M0 26 L321 26 M16 8 L20 8 M29 8 L33 8 M42 8 L46 8", x: 0, y: -104, w: 337, h: 40, color: white}
  [text#address] example.org/sky {x: 18, y: -111, size: 19, maxw: 950, bold: true, color: white}
[group#Result] Result {arrange: free, x: -18, y: 0, say: "解析、排版、绘制。", pause: 1700}
  [text#hero] 星空 {x: -79, y: -53, size: 42, maxw: 950, bold: true, color: yellow}
  [node:sketch#moon] moon {svg: "M27 0 C-5 1 -11 43 19 51 Q43 57 51 33 C21 44 11 14 27 0", x: 80, y: -48, w: 66, h: 62, color: yellow}
  [node:sketch#peaks] peaks {svg: "M0 76 L71 15 L115 54 L185 0 L279 76 M52 32 L72 39 L87 29 M162 19 L184 28 L201 14 M1 78 L278 78", x: 0, y: 49, w: 286, h: 90, color: white}
  [node:sketch#stars] stars {svg: "M0 13 L24 13 M12 0 L12 25 M136 4 L150 4 M143 0 L143 12 M223 20 L238 20 M231 11 L231 29", x: 0, y: -3, w: 259, h: 47, color: yellow}
  [node:sketch#lines] lines {svg: "M0 0 L266 0 M0 15 L166 15", x: 0, y: 113, w: 276, h: 40, color: white}
