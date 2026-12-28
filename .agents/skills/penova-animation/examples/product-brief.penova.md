---
title: Penova · 从脚本到讲解
aspectRatio: 16:9
subtitles: auto
---

=== scene ===
title: 写下要讲的关系
theme: chalkboard
layout: flow-horizontal
camera: auto-follow
pacing: natural
transition: crossfade
---
[root#idea] Penova | 手绘讲解 {color: yellow, icon: spark, pause: 1100, say: "在 Penova 里，先写下你要讲清楚的关系。"}
[step#script] 纯文本脚本 | 请求与响应 {color: white, pause: 1100, say: "例如浏览器发出请求，服务器返回网页。"}
[highlight#board] 自动排版 | 逐笔绘制 {color: cyan, pause: 1100, say: "Penova 把文字和箭头排好，再一笔一笔画出来。"}
#idea -> #script
#script -> #board

=== scene ===
title: 让画面继续动
theme: chalkboard
layout: flow-horizontal
camera: auto-follow
pacing: natural
---
[node:code#formula] Formula {title: "函数", lines: "f(x,t) = sin(x-t)", color: white, pause: 1900, say: "还可以把时间写进公式。这里的 t 就是时间。"}
[node:wave#signal] Signal {title: "行波", fn: "sin(x-t)", color: cyan, pause: 3000, say: "写入一个随时间变化的函数，曲线画完后，波峰还会继续移动。"}
[highlight#out] 导出视频 | 画面与字幕 {shape: underline, color: yellow, pause: 2200, say: "改好脚本，再把这段讲解连同字幕一起导出。"}
#formula -> #signal
#signal -> #out
