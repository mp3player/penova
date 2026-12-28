---
title: 输入网址后发生了什么？
aspectRatio: 16:9
subtitles: auto
---

=== scene ===
title: 先找到服务器
theme: chalkboard
layout: storyboard
camera: static-overview
hand: tip-only
pacing: crisp
transition: crossfade
---
[group#Start] Start {arrange: free, x: 0, y: -80, say: "从网址中读出域名。", pause: 1100}
  [text] 先找到服务器 {x: 0, y: -57, size: 60, maxw: 800, bold: true, color: white}
  [text] 01   /   DNS {x: 0, y: -120, size: 21, maxw: 800, bold: true, color: yellow}
  [node:sketch] Before {svg: "M12 22 Q10 18 18 18 L101 18 Q108 18 108 24 L108 94 Q108 100 102 100 L17 100 Q12 100 12 94 Z M12 37 L108 37 M20 27 L22 27 M29 27 L31 27 M38 27 L40 27 M28 54 L89 54 M28 67 L62 67 M28 80 L51 80 M76 64 L81 89 L87 82 L95 91 L100 86 L92 78 L101 74 Z", x: -215, y: 94, w: 168, h: 168, color: white}
  [text] 域名 {x: -215, y: 207, size: 35, maxw: 800, bold: true, color: white}
[group#Result] Result {arrange: free, x: 120, y: 43, say: "无缓存就查 DNS 找 IP。", pause: 1980}
  [node:sketch] Next {svg: "M5 65 Q50 49 114 56 M99 42 L115 56 L97 69", x: -120, y: -24, w: 178, h: 178, color: yellow}
  [node:sketch] After {svg: "M60 109 C54 98 22 70 22 47 C22 -1 98 -1 98 47 C98 68 67 99 60 109 Z M60 28 A18 18 0 1 1 59 28 M30 98 Q0 107 41 112 M76 112 Q116 108 89 98", x: 95, y: -29, w: 168, h: 168, color: yellow}
  [text#outcome] IP 地址 {x: 95, y: 84, size: 36, maxw: 800, bold: true, color: yellow}

=== scene ===
title: 再发出请求
theme: chalkboard
layout: storyboard
camera: static-overview
hand: tip-only
pacing: crisp
transition: crossfade
---
[group#Start] Start {arrange: free, x: 0, y: -80, say: "先建立安全连接。", pause: 1100}
  [text] 再发出请求 {x: 0, y: -57, size: 60, maxw: 800, bold: true, color: white}
  [text] 02   /   HTTPS {x: 0, y: -120, size: 21, maxw: 800, bold: true, color: yellow}
  [node:sketch] Before {svg: "M32 53 L32 36 C32 -1 88 -1 88 36 L88 53 M44 53 L44 35 C44 14 76 14 76 35 L76 53 M20 53 L100 53 L100 108 L20 108 Z M56 83 C35 58 85 58 64 83 L65 95 L55 95 Z", x: -215, y: 94, w: 168, h: 168, color: white}
  [text] 建立连接 {x: -215, y: 207, size: 35, maxw: 800, bold: true, color: white}
[group#Result] Result {arrange: free, x: 120, y: 43, say: "再请求指定页面。", pause: 1980}
  [node:sketch] Next {svg: "M5 65 Q50 49 114 56 M99 42 L115 56 L97 69", x: -120, y: -24, w: 178, h: 178, color: yellow}
  [node:sketch] After {svg: "M10 30 L109 30 L109 95 L10 95 Z M10 30 L60 70 L109 30 M10 95 L45 59 M109 95 L75 59 M17 16 L42 16 M3 22 L30 22", x: 95, y: -29, w: 168, h: 168, color: yellow}
  [text#outcome] HTTP 请求 {x: 95, y: 84, size: 36, maxw: 800, bold: true, color: yellow}

=== scene ===
title: 最后画出页面
theme: chalkboard
layout: storyboard
camera: static-overview
hand: tip-only
pacing: crisp
transition: crossfade
---
[group#Start] Start {arrange: free, x: 0, y: -80, say: "服务器发回 HTML。", pause: 1100}
  [text] 最后画出页面 {x: 0, y: -57, size: 60, maxw: 800, bold: true, color: white}
  [text] 03   /   HTML {x: 0, y: -120, size: 21, maxw: 800, bold: true, color: yellow}
  [node:sketch] Before {svg: "M25 8 L72 8 L96 32 L96 111 L25 111 Z M72 8 L72 32 L96 32 M49 48 L36 60 L49 72 M71 48 L84 60 L71 72 M65 45 L55 75 M38 88 L83 88 M38 98 L69 98", x: -215, y: 94, w: 168, h: 168, color: white}
  [text] HTML 文档 {x: -215, y: 207, size: 35, maxw: 800, bold: true, color: white}
[group#Result] Result {arrange: free, x: 120, y: 43, say: "解析、排版、绘制。", pause: 1980}
  [node:sketch] Next {svg: "M5 65 Q50 49 114 56 M99 42 L115 56 L97 69", x: -120, y: -24, w: 178, h: 178, color: yellow}
  [node:sketch] After {svg: "M9 17 L110 17 L110 102 L9 102 Z M9 34 L110 34 M18 25 L21 25 M28 25 L31 25 M20 46 L57 46 L57 89 L20 89 Z M20 80 L34 63 L45 74 L51 69 L57 77 M69 49 L98 49 M69 60 L92 60 M69 71 L96 71 M69 86 L82 86", x: 95, y: -29, w: 168, h: 168, color: yellow}
  [text#outcome] 网页 {x: 95, y: 84, size: 36, maxw: 800, bold: true, color: yellow}
[node:annotate] Mark {target: "#outcome", style: underline, color: yellow, pause: 650}
