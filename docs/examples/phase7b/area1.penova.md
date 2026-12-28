---
title: 周长相同，面积也相同吗？
aspectRatio: 9:16
subtitles: auto
---

=== scene ===
title: 量外圈
theme: blueprint
font: xiaolai
layout: storyboard
camera: static-overview
hand: tip-fade
pacing: crisp
transition: crossfade
---
[text#topic] 12 米围栏 {x: -18, y: -300, size: 48, maxw: 780, bold: true, color: white, say: "能围多大的菜地？", pause: 1450}
[group#square] square {arrange: free, x: -18, y: -154, say: "四条边各三米。", pause: 1540}
  [node:sketch#plot0] Ink {svg: "M0 0 H117 V117 H0 Z", x: -96, y: 0, w: 133, h: 133, color: cyan}
  [text#size0] 3 × 3 {x: 83, y: -31, size: 34, maxw: 780, bold: true, color: white}
  [text#value0] 周长 12 米 {x: 83, y: 27, size: 27, maxw: 780, bold: true, color: cyan}
[group#rect] rect {arrange: free, x: -18, y: 41, say: "两条四米，两条两米。", pause: 1540}
  [node:sketch#plot1] Ink {svg: "M0 0 H156 V78 H0 Z", x: -96, y: 0, w: 172, h: 94, color: yellow}
  [text#size1] 4 × 2 {x: 83, y: -31, size: 34, maxw: 780, bold: true, color: white}
  [text#value1] 周长 12 米 {x: 83, y: 27, size: 27, maxw: 780, bold: true, color: yellow}

=== scene ===
title: 数里面
theme: blueprint
font: xiaolai
layout: storyboard
camera: static-overview
hand: tip-fade
pacing: crisp
transition: crossfade
---
[text#topic] 每格 1 平方米 {x: -18, y: -321, size: 39, maxw: 780, bold: true, color: white, say: "数数里面的方格。", pause: 1200}
[group#square] square {arrange: free, x: -18, y: -183, say: "蓝色有几格？", pause: 1460}
  [node:sketch#plot0] Ink {svg: "M0 0 H141 V141 H0 Z M47 0 V141 M94 0 V141 M0 47 H141 M0 94 H141", x: -66, y: 0, w: 157, h: 157, color: cyan}
  [text#size0] 3 × 3 {x: 102, y: 0, size: 31, maxw: 780, bold: true, color: cyan}
[group#rect] rect {arrange: free, x: -18, y: -6, say: "黄色呢？", pause: 1460}
  [node:sketch#plot1] Ink {svg: "M0 0 H188 V94 H0 Z M47 0 V94 M94 0 V94 M141 0 V94 M0 47 H188", x: -66, y: 0, w: 204, h: 110, color: yellow}
  [text#size1] 4 × 2 {x: 102, y: 0, size: 31, maxw: 780, bold: true, color: yellow}
[text#answer] 9 格  ≠  8 格 {x: -18, y: 122, size: 43, maxw: 780, bold: true, color: white, say: "同周长，面积却不同。", pause: 2170}
