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
  [text#title] 先找到服务器 {x: 0, y: -267, size: 46, maxw: 950, bold: true, color: white}
[group#Result] Result {arrange: free, x: -18, y: 0, say: "无缓存就查 DNS 找 IP。", pause: 1154}
  [node:sketch#pointer] pointer {svg: "M9 0 Q15 52 11 94 M0 80 L11 94 L23 80", x: 0, y: 9, w: 45, h: 74, color: yellow}
  [text#dns] DNS 查询 {x: 85, y: 9, size: 23, maxw: 950, bold: true, color: white}
  [text#ip] 示例 IP 地址 {x: 0, y: 67, size: 22, maxw: 950, bold: true, color: white}
  [text#outcome] 192.0.2.8 {x: 0, y: 117, size: 51, maxw: 950, bold: true, color: yellow}
