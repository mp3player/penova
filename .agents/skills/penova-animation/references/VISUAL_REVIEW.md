# Visual review worksheet

## Before drawing

Freeze the audience, language, orientation, duration range and one question a viewer should be able to answer. When testing a first draft, keep the brief separate from previous finished movies. Save v0 before any edits. Run the installed runner with `--spec` and check the registered layout, camera, hand, node IDs, property names and units. Use the closest [paired template](STORYBOARDS.md) for the requested aspect. Replace its subject and artwork. Keep a separate script for each orientation.

Write one row per scene. These are planning notes outside the script.

| Relationship | First object | Action | Visible evidence at the end | Spoken line |
| --- | --- | --- | --- | --- |
| A queue can stay the same length | Three numbered tickets | Cross one off, add one | The crossed ticket and three active numbers | “一个人走了，又来了一位。” |

Give independent beats their own steps. For a shared beat use one group with a single say. Choose a fixed view when the objects must stay comparable. Use matching scales, consistent colors and one visible point of reference. Keep controls and captions clear of labels and the moving pen, especially on portrait screens.

| Risk | Weak draft | Revision to test |
| --- | --- | --- |
| Repeated composition | Draw the same two completed lists twice with new headings. | Keep both lists visible and add the decisive tick. If a new scene is needed, switch from a list to a count that preserves its color key. |
| Reading during drawing | Narrate the final total while the first entry is still being drawn. | Ask viewers to count, draw the entries, then reveal the total in a separate step. Check the moment the last digit becomes readable against the cue end. |
| Long caption | “我们现在一起仔细看一下这个队伍里面到底还剩下多少个人呢？” | “还剩几人？” Put the explanation in the following beat. Check rendered line endings for stranded punctuation, broken words and ellipses. |

Read each cue aloud against its actual window. Account for simultaneous drawing and reading. Move idle time to a hard-to-read result. Use `hand: tip-fade` when a parked pen competes with a moving subject. For a looping wave or a single orbit check the actual post-draw interval. Explicit pauses and automatic holds overlap. Avoid counting them twice.

## Inspect the movie

1. Check the intended exporter and duration, resolve diagnostics, then export with `--strict` using the same fonts. Keep the movie, JSON, SRT and script together. Check the opening by 3 seconds, first visible relationship, busiest frame, middle of the action, answer reveal and last stable frame before a cut. For a single scene use the last stable frame. For a static diagram sample the stroke in progress. Use cue times and playback to locate events. Check just before the reveal for spoilers.
2. With FFmpeg available, extract a frame for each event. Example for an event at 4.2 seconds in a 30 fps constant-rate export, zero-based frame 126. Use the movie's actual rate and replace the filename each time.

~~~sh
ffmpeg -i story.mp4 -vf "select=eq(n\,126)" -frames:v 1 event-126.png
~~~

3. Open the images. Watch the adjacent motion at normal speed where possible. Check whether the key object has appeared by 3 seconds. Trace every arrow from origin to tip. A nearby label can still leave the tip pointing into empty space. Check small-screen readability, visible comparison targets, pen travel, caption overlap and safe margins. Repeat with sound off. A valid script or a poster alone cannot establish visual quality. If playback or images are unavailable, report exactly which checks remain.
4. Before revising, record version, time, observed problem, proposed edit and expected visible change. Re-export, find the equivalent event again and record the result. Keep working examples of both versions. Stop after two visual revision rounds and flag unresolved issues for the author. Track syntax retries, editorial edits, elapsed time and viewer feedback separately.
5. Check the target duration, conclusion and evidence, then import the exported JSON in Studio. Edit a label on a copy, save, reopen it and verify the change, remaining objects and captions. For a transfer test start from a second unseen brief. Report first-draft usability separately from eventual success.
