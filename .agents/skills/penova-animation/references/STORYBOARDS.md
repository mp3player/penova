# Paired storyboard templates

Start with the script matching the output orientation. Keep it editable. Use a fresh project for each orientation when working through the CLI.

| Intent | Landscape | Portrait | What to change |
| --- | --- | --- | --- |
| Explain one concept | [Cache](../templates/concept-wide.penova.md) | [Cache](../templates/concept-vertical.penova.md) | Question, example, outcome and icon |
| Compare two things | [Enlarging images](../templates/compare-wide.penova.md) | [Enlarging images](../templates/compare-vertical.penova.md) | Draw comparable objects at the same size, then name the visible difference |
| Explain a process | [Writing](../templates/steps-wide.penova.md) | [Writing](../templates/steps-vertical.penova.md) | Use three verbs and one concrete detail per step |

## Template choices

- The landscape comparison puts examples side by side. The portrait version puts the examples above one another, with their labels alongside. Maintain the matching IDs across both files. Switching only the aspect ratio in a standalone script leaves the old coordinates in place.
- Use one accent to connect the direction arrow and outcome. Test the frame in grayscale. A larger title and clear spacing still carry meaning when color is lost.
- Use a short action such as “先找到服务器” above “域名 → IP 地址”. Avoid placing a full sentence inside every box. In a free group, put narration and the pause on its parent. A child is part of the same drawing step.
- Start with a static camera for a relationship visible in one frame. A follow camera can move the title while the viewer compares two fixed objects. Change the camera only if a new region needs attention.

## Engine behavior

With `layout: storyboard` and `camera: static-overview`, the nominal board is 880 × 480 or 480 × 880 in logical units. The origin is at the centre. Positive y points down. The coordinates in the templates are starting points. Long replacements can overrun the frame. Check wrapping and spacing with the intended font. Use `maxw` and an explicit `size` for large text.

Portrait storyboard captions are centred at 73% of the picture height. Spotlight is optional. With spotlight enabled, this layout keeps older steps at 64% opacity and restores full contrast at the end. Other built-in layouts retain the previous 26% floor and 89% caption position. The camera, color, font, pauses and drawing order are script choices.

## Before release

1. Run the target exporter's check. Inspect the actual duration and each cue. Keep a compact portrait caption, preferably a single short phrase.
2. Review the first three seconds, the frame after each drawing completes, the transition and the ending. Check a phone-sized preview with a provisional right and bottom overlay. Verify again in the destination app because its controls vary.
3. For a new subject replace both text and illustration. Example: “什么是蒸发？” pairs with a water surface and rising vapor. Reusing a database drawing from the cache template would imply the wrong relationship.
4. Ask new viewers what they noticed first and what they remember. Report missing audience or device checks explicitly.
