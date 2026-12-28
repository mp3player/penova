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
[group#Start] Start {arrange: free, x: -18, y: -80, say: "从网址中读出域名。", pause: 1100}
  [text] 先找到服务器 {x: 0, y: -194, size: 48, maxw: 800, bold: true, color: white}
  [text] 01   /   DNS {x: 0, y: -251, size: 21, maxw: 800, bold: true, color: yellow}
  [node:sketch] Before {svg: "M12 22 Q10 18 18 18 L101 18 Q108 18 108 24 L108 94 Q108 100 102 100 L17 100 Q12 100 12 94 Z M12 37 L108 37 M20 27 L22 27 M29 27 L31 27 M38 27 L40 27 M28 54 L89 54 M28 67 L62 67 M28 80 L51 80 M76 64 L81 89 L87 82 L95 91 L100 86 L92 78 L101 74 Z", x: 0, y: -85, w: 124, h: 124, color: white}
  [text] 域名 {x: 0, y: -6, size: 27, maxw: 800, bold: true, color: white}
[group#Result] Result {arrange: free, x: -18, y: 69, say: "无缓存就查 DNS 找 IP。", pause: 1980}
  [node:sketch] Next {svg: "M58 6 Q51 55 60 114 M46 100 L60 115 L74 98", x: 0, y: -112, w: 64, h: 64, color: yellow}
  [node:sketch] After {svg: "M60 109 C54 98 22 70 22 47 C22 -1 98 -1 98 47 C98 68 67 99 60 109 Z M60 28 A18 18 0 1 1 59 28 M30 98 Q0 107 41 112 M76 112 Q116 108 89 98", x: 0, y: -27, w: 124, h: 124, color: yellow}
  [text#outcome] IP 地址 {x: 0, y: 56, size: 29, maxw: 800, bold: true, color: yellow}
