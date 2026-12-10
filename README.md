# gogoga Outline

**English** | [简体中文](https://github.com/JackWeiGogoga/gogoga-outline/blob/main/README.zh-CN.md)

**Website:** [obsidian.gogoga.top](https://obsidian.gogoga.top/en/plugins/gogoga-outline/) — screenshots, features and downloads.

A heading rail pinned to the edge of the editor, in the style of Codex's
document navigator. Companion to the [gogoga](https://github.com/JackWeiGogoga/gogoga-theme) theme, but it depends
on nothing from the theme and works anywhere.

The interface follows Obsidian's language setting — English, or Simplified Chinese when Obsidian is set to Chinese.

![Demo: hover wave with section previews, click to jump, rest to open the full outline, keyboard navigation](https://raw.githubusercontent.com/JackWeiGogoga/gogoga-outline/main/docs/demo.gif)

## Install

### Community plugins (recommended)

Settings → Community plugins → turn off **Restricted mode** → **Browse**, search for **gogoga Outline**, install it, then click **Enable**. Updates show up there too.

### Manual install

For offline machines (such as a company network) or to pin a specific version:

1. Open the [Releases page](https://github.com/JackWeiGogoga/gogoga-outline/releases/latest) and download the three files `main.js`, `manifest.json`, `styles.css` under **Assets**. **Don't download the Source code archives**: they are the source code, which Obsidian can't load.
2. In your vault's folder, go to `.obsidian/plugins/`, create a folder named `gogoga-outline`, and put the files in it, so you end up with paths like `<vault>/.obsidian/plugins/gogoga-outline/main.js`.
   - `.obsidian` is a hidden folder: press `⌘ ⇧ .` in Finder on macOS; on Windows, tick **Hidden items** under **View** in File Explorer.
3. Restart Obsidian (or click the refresh button under Settings → Community plugins), then enable **gogoga Outline** in the list of installed plugins.

On phones, where moving files around is awkward, use the community plugins browser.

## What it does

- **At rest**: a column of identical short dashes, one per heading. The dash
  for the section you are currently reading is accent-colored. In a long note
  whose dashes would not fit, the rail still stays within the window: only the
  higher-level headings get a dash (the hidden ones count toward the dash above
  them), and clicking anywhere on the rail jumps to the nearest dash.
- **On hover**: a dock-style wave. Each dash grows by a gaussian falloff of
  its distance to the cursor, so the crest follows the pointer continuously
  rather than snapping between items.
- **Preview**: the section under the crest shows a card with its heading and
  the opening lines of that section, markdown stripped. The card slides
  along as the crest moves.
- **Click**: scrolls to that heading.
- **On rest**: hold the pointer still on the rail for a moment and the whole
  outline unfolds beside it, indented by heading level. Scrubbing the wave
  never triggers it — the timer re-arms on any real movement, so only
  actually coming to a stop opens the panel.
- **While the panel is open**: the rail becomes its scrubber. Running the
  pointer down the dashes highlights the matching row instead of stacking a
  preview card on top of the panel; a click commits and closes.

The panel is a plain flyout: the rail does not move. Nothing shifts out from
under the cursor mid-gesture, and a fifty-heading note behaves exactly like a
five-heading one (the panel scrolls internally and opens with the current
section in view). Rows slide in from the rail side with a short per-row
stagger.

Leaving either the rail or the panel starts a 180ms close timer that entering
the other cancels, which is what lets you cross the gap between them. Escape
closes. The `Toggle global outline` command opens it pinned — it stays until you
close it, and takes keyboard focus so up/down/enter navigate it.

One rail per open markdown pane; rails follow pane splits and close with
them.

## Focus mode and hover highlight (gogoga theme)

Two commands — `Toggle focus mode` (切换聚焦模式) and `Toggle hover line
highlight` (切换悬停行强调) — switch on writing effects built into the
[gogoga theme](https://github.com/JackWeiGogoga/gogoga-theme): in focus mode
only the paragraph with the cursor stays bright, and hover highlight tints the
line under the mouse. Bind them in Settings → Hotkeys; the same switches are at
the bottom of this plugin's settings, and the state survives a restart. Under
other themes they do nothing.

## Settings

Side (`Position`, left/right), minimum heading count before the rail
appears (`Minimum headings`), whether hovering shows the preview card
(`Show section preview on hover`), how the panel opens (`Open mode`:
`Open on rest`, `Rest on the edge, no rail`, or `Hotkey only`) and after how long (`Rest delay`), panel
width (`Panel width`), and how deep the panel goes (`Panel depth`) — headings below
the depth cap are left out of the panel but keep their dash on the rail.

`Rest on the edge, no rail` hides the rail: rest the pointer anywhere in a
narrow strip along that edge of the note (any height) and the outline opens
right next to the pointer, so moving straight in reaches it. Passing over the
edge without stopping does nothing. Phones and tablets have no hover and keep
the rail.

**How the outline shows**: the button at the top of the panel, right of the
search box, opens a menu with three choices:

- **Normal**: the outline closes when you move away (the default).
- **Pinned**: the outline stays open as you click into the note, type, press
  Esc or move the pointer away; it still floats over the note, which doesn't
  make room for it. Clicking a heading jumps as usual, and it stays pinned when
  you switch notes. Each pane is pinned on its own, and nothing stays pinned
  after a restart. The "Pin or unpin the outline" command does the same.
- **Always open**: the same as the `Keep the full outline open` setting below,
  for every pane. The "Toggle keeping the full outline open" command switches
  it too, so you can bind a hotkey to it.

The button shows a pin while pinned and a panel icon while always open.

**Links in headings**: a heading such as `## See [[Other note]]` shows as
"See Other note" in the outline, with the link in link color. Click the link
text to open it (Ctrl/Cmd-click or middle-click for a new tab, hold Ctrl/Cmd
to preview it); click anywhere else on the row to jump to the heading.
Searching matches the text as shown.

A few more panel options, all off by default:

- `Keep the full outline open`: the full outline stays open at the edge of the
  note instead of the rail, like a docked outline panel, and the note makes
  room for it. Clicking a heading scrolls to it; Esc doesn't close it; the
  outline command moves keyboard focus into it. Not on phones. Drag the panel's
  inner edge to resize it for that pane only; double-click the edge to reset.
- `Fit width to headings`: each note's panel is as wide as its longest heading
  needs, up to `Panel width`.
- `Font size`: text size of the full outline (default 12.5 px).
- `Indent guides`: vertical lines under each heading's subheadings, like the file
  explorer's.
- `Keep the outline open after clicking`: clicking a heading scrolls to it and
  leaves the panel open; close it with Esc or the command. While it stays
  open, the section you scroll to is kept in view in the panel.
- `Expand only the current heading`: the heading you are reading (or just
  clicked) is expanded all the way and the headings above it are opened;
  everything else folds down to `Levels shown for other headings` (top
  headings only by default). In a note under one single top heading, that
  heading counts as the title and levels count from the headings below
  it. Arrows appear in
  front of headings: click to expand or collapse one level, double-click to
  expand the whole branch; ←/→ work too when the panel has focus. Set
  `Levels shown for other headings` to `All` and only the arrows you click
  fold anything.
- `Fold arrows` (off by default): headings with subheadings get an arrow in
  the full outline and everything starts unfolded; click to fold or unfold
  that section, double-click to unfold everything under it, or use ←/→ when
  the panel has focus. Folds last while the note stays open and reset when
  you switch notes; search ignores them.
- With either of the two above on, a button at the top right of the full
  outline (next to the search box) collapses or expands every heading at
  once, and there are commands for both (`Collapse all headings`,
  `Expand all headings`). Collapsing keeps the top level; in a note under a
  single top heading, that title stays open so its sections still show.
- `Show full titles`: long headings wrap instead of being cut off.
- `Show headings in their heading style`: each row in the full outline takes
  the color, weight and font your theme gives that heading level, with its
  size scaled slightly by level too, so levels are easier to tell apart; the
  row you are reading stays accent-colored.
- `Show heading levels`: puts H1, H2, H3… in front of each row of the full outline.

## Move sections

Drag a heading in the full outline (docked, hovered open, or opened with the command)
to move its whole section — subheadings and text — somewhere else in the note. An accent
line shows where it will land; drop below the last row to move it to the end. Heading
levels stay as they are, and blank lines don't pile up where the section was. In editing
view one ⌘Z / Ctrl+Z undoes the move. Press Esc while dragging to cancel. A press that
barely moves is still a click. Desktop only, with a mouse.

## Search headings

To find a heading in a long note, the full outline has a search box at the top. Typing
keeps only the matching headings, with their parent headings in a lighter color so you
can see which section each one is in; the matched text is highlighted and the number of
matches shows on the right. Several words separated by spaces must all appear; case
doesn't matter; headings deeper than the panel's level limit are searched too. While
searching, the matching dashes on the rail turn accent-colored, so you can see where
the results are in the note.

- **Open it**: hover the rail and click the magnifier that appears at its top, or use
  the `Search headings` command (bind a hotkey in Settings → Hotkeys). Typing while the
  panel has focus also goes into the search box.
- **Keyboard**: ↓/↑ move between matches, Enter jumps; Esc clears the search, and a
  second Esc closes the panel (with the outline docked, it hands focus back to the note).

`$formulas$` in headings render in the panel and the preview card.

## Notes on scrolling behavior

Both modes virtualize their DOM, and both therefore trade some smoothness
for landing on the right line.

Editing mode branches on `cm.viewport`, the range CodeMirror has actually
rendered. Inside it every line height is measured rather than estimated, so
the plugin's own arithmetic is exact and it glides. Outside it, placement is
handed to `EditorView.scrollIntoView`, which re-measures until its target is
stable — exact, but instant, since it defers the scroll to its next measure
pass and there is no reliable moment to intercept and re-animate.

Two things make the naive approach wrong, and both are easy to miss. CM6
reports block positions relative to the *document* top while `scrollTop` is
relative to the *scroller* top, and Obsidian pads the scroller by
`--file-margins` — so `lineBlockAt().top` used directly is off by that
padding (32px by default), in the jump and in current-section tracking
alike. And a line that has never been rendered carries an estimated height,
so a target computed from the height map drifts by however much unmeasured
content lies in between, then drifts further mid-flight as the scroll
measures those lines on the way past.

Reading mode is virtualized — sections scroll out of the DOM entirely — so
the plugin scrolls smoothly when the target heading is currently rendered
and falls back to Obsidian's line-based `applyScroll` (an instant jump) when
it is not. Nearby headings therefore glide and distant ones jump. Current-
section tracking in reading mode uses `getScroll()`, which is line-based and
unaffected by virtualization.

## Tuning

The wave constants sit at the top of `main.js`: `BASE_W` (dash length at
rest), `MAX_EXTRA` (added length at the crest), `SIGMA` (falloff radius in
px), and their height counterparts. Alongside them: `DWELL_TOL` (how much
drift still counts as holding still), `CLOSE_GRACE`, `INDENT_STEP`, and the
row `STAGGER`.

## A CSS note

Panel rows are `<button>`s, and Obsidian's core button rules outrank a bare
`all: unset`. The reset therefore repeats itself for `:hover` and `:focus`,
and everything visual lives in a rule one selector deeper — otherwise the
`:hover` copy of `all: unset` claws the row's own styling back on hover and
the rows render as gray pills.

## Community

Bugs and feature requests: please open an [issue](https://github.com/JackWeiGogoga/gogoga-outline/issues) with a screenshot or recording and the version. Chinese-speaking users can also join the WeChat group: add `JackWeiGogoga` with the note “gogoga”, or scan the QR code on the [community page](https://obsidian.gogoga.top/en/community/).

## Support

gogoga is free and open source. If this plugin helps you, you can support its development on [afdian (爱发电)](https://afdian.com/a/jackweigogoga). Obsidian also shows a support button for it in the community directory. Bug reports and ideas help just as much.

## Changelog

What changed in each version is in [CHANGELOG.md](CHANGELOG.md) ([中文](CHANGELOG.zh-CN.md)). Add the new version there before releasing: the release notes are taken from it, and the release fails when the entry is missing.

## License

MIT, see [LICENSE](https://github.com/JackWeiGogoga/gogoga-outline/blob/main/LICENSE).
