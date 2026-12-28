---
title: 周长相同，面积也相同吗？
aspectRatio: 9:16
subtitles: auto
---

=== scene ===
title: 周长一样吗？
theme: blueprint
font: xiaolai
layout: storyboard
camera: static-overview
hand: tip-only
pacing: crisp
transition: crossfade
---
[text#topic] 周长一样吗？ {x: -18, y: -290, size: 44, maxw: 780, bold: true, color: white, say: "同样长的十二米围栏，能围出不同大小的菜地吗？", pause: 1450}
[group#square] square {arrange: free, x: -18, y: -142, say: "三米乘三米，周长十二米。", pause: 1650}
  [node:sketch#plot0] Ink {svg: "M0 0 H117 V117 H0 Z M39 0 V117 M78 0 V117 M0 39 H117 M0 78 H117", x: -97, y: 0, w: 133, h: 133, color: cyan}
  [text#size0] 3 × 3 {x: 83, y: -31, size: 34, maxw: 780, bold: true, color: white}
  [text#value0] 周长 12 米 {x: 83, y: 27, size: 26, maxw: 780, bold: true, color: cyan}
[group#rect] rect {arrange: free, x: -18, y: 54, say: "四米乘两米，周长也是十二米。", pause: 1650}
  [node:sketch#plot1] Ink {svg: "M0 0 H156 V78 H0 Z M39 0 V78 M78 0 V78 M117 0 V78 M0 39 H156", x: -97, y: 0, w: 172, h: 94, color: yellow}
  [text#size1] 4 × 2 {x: 83, y: -31, size: 34, maxw: 780, bold: true, color: white}
  [text#value1] 周长 12 米 {x: 83, y: 27, size: 26, maxw: 780, bold: true, color: yellow}

=== scene ===
title: 面积也一样吗？
theme: blueprint
font: xiaolai
layout: storyboard
camera: static-overview
hand: tip-only
pacing: crisp
transition: crossfade
---
[text#topic] 面积也一样吗？ {x: -18, y: -290, size: 44, maxw: 780, bold: true, color: white, say: "再数数里面有几格。", pause: 1450}
[group#square] square {arrange: free, x: -18, y: -142, say: "每格一平方米，正方形有九格。", pause: 1650}
  [node:sketch#plot0] Ink {svg: "M0 0 H117 V117 H0 Z M39 0 V117 M78 0 V117 M0 39 H117 M0 78 H117", x: -97, y: 0, w: 133, h: 133, color: cyan}
  [text#size0] 3 × 3 {x: 83, y: -31, size: 34, maxw: 780, bold: true, color: white}
  [text#value0] 9 平方米 {x: 83, y: 27, size: 26, maxw: 780, bold: true, color: cyan}
[group#rect] rect {arrange: free, x: -18, y: 54, say: "长方形只有八格，周长相同，面积却不同。", pause: 1650}
  [node:sketch#plot1] Ink {svg: "M0 0 H156 V78 H0 Z M39 0 V78 M78 0 V78 M117 0 V78 M0 39 H156", x: -97, y: 0, w: 172, h: 94, color: yellow}
  [text#size1] 4 × 2 {x: 83, y: -31, size: 34, maxw: 780, bold: true, color: white}
  [text#value1] 8 平方米 {x: 83, y: 27, size: 26, maxw: 780, bold: true, color: yellow}
