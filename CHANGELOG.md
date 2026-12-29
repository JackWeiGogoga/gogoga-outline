# Changelog

All notable changes to gogoga Outline are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/). 中文版见 [CHANGELOG.zh-CN.md](CHANGELOG.zh-CN.md).

## [Unreleased]

## [0.17.2] - 2026-12-29

### Fixed
- When the full outline is kept open (docked), it now moves up above Obsidian's status bar whenever they overlap, so the last heading stays visible and clickable (#17). When the status bar is hidden or on the other side, the panel keeps its default bottom margin.
- On phones and tablets, long-pressing the rail to scrub across distant sections now keeps the highlighted heading synced with the section under your finger, accounting for the floating mobile header bar.

## [0.17.1] - 2026-12-19

### Fixed
- In Live Preview, keeping the outline docked no longer makes native Markdown table columns jump in width as you move between cells (#15).

## [0.17.0] - 2026-12-15

### Added
- Heading numbers from Auto Headings (#14): when Auto Headings (1.3.3 or later) is set to "Display only", the numbers it shows in front of headings now appear in the outline panel too, as well as in search results and the heading preview, just like in the core Outline. The note itself is not changed. The numbers update when you edit headings or change Auto Headings' settings, and go away when it is turned off or switched to writing numbers into the file. Search still matches the heading text only.

## [0.16.2] - 2026-12-11

### Fixed
- On phones and tablets, themes that give every button a forced background and shadow (Maple does) no longer turn each outline row into a card or hide which heading is current. The rows, the rail and the panel's small buttons keep the outline's own backgrounds, so the current heading is marked again and stays readable.

## [0.16.1] - 2026-12-11

### Fixed
- The current heading stays readable in themes whose active-item background is the accent color itself, such as Maple with a custom accent. With "Show headings in their heading style" on, the current row now keeps its heading color and is marked by the background alone; with it off, the row switches to the theme's own active-item text color only when the accent would not stand out against that background. The H1, H2… level tags on that row follow along.

## [0.16.0] - 2026-12-10

### Added
- Links in headings (#11): a heading such as `## See [[Other note]]` shows as "See Other note" in the outline instead of the raw `[[…]]`, with the link in link color. Aliases, `[[note#section]]` and `[text](url)` links show their text too. Click the link text to open it (Ctrl/Cmd-click or middle-click for a new tab, hold Ctrl/Cmd to preview it); click elsewhere on the row to jump to the heading. Search, the rail and the panel width go by the text as shown.
- How the outline shows (#12): the pin button at the top of the panel now opens a menu to switch between Normal, Pinned and Always open (the same as "Keep the full outline open"). The button is there while always open too, so you can leave it without going to the settings. Its icon shows the current mode.
- Command "Toggle keeping the full outline open", so it can have a hotkey.

## [0.15.1] - 2026-12-10

### Fixed
- In a pinned outline, the row the pointer last rested on no longer keeps its grey background after the pointer leaves while the search box has focus, which looked like a second current heading. A row picked with the arrow keys is cleared too once you click back into the note.

## [0.15.0] - 2026-12-10

### Added
- Open mode "Rest on the edge, no rail" (#10): the rail is hidden, and resting the pointer anywhere along that edge of the note opens the outline, right next to the pointer. Passing over the edge without stopping does nothing. Phones and tablets keep the rail.
- Pin the outline (#10): a pin button at the top of the panel, next to the search box, keeps the outline open while you click into the note, type, press Esc or move away. It floats over the note rather than making room like "Keep the full outline open", stays pinned when you switch notes, and unpins with the button, the new command "Pin or unpin the outline", or "Toggle global outline".

## [0.14.1] - 2026-12-10

### Fixed
- Clicking a heading on the rail while the full outline is open no longer throws the panel to the top of the note (#9). It happened with "Keep the outline open after clicking" and "Expand only the current heading" on, when the heading clicked was still folded away in the panel: the panel now stays centered on the rail.
- After jumping to a heading near the end of a short note, that heading stays current. Before, because the note could not scroll far enough to bring it to the top, the highlight fell back to a heading above it once the scroll stopped, and "Expand only the current heading" folded the section you had just opened.

## [0.14.0] - 2026-12-09

### Added
- Collapse or expand every heading at once (#8): with "Fold arrows" or "Expand only the current heading" on, a button at the top right of the full outline, next to the search box, toggles between the two, and there are commands "Collapse all headings" and "Expand all headings" to bind to hotkeys. Collapsing keeps the top level; in a note under a single top heading, that title stays open so its sections still show. In a panel opened by hovering, the button stays under the pointer after the outline gets shorter or taller, so the panel doesn't slip away and close.

### Changed
- When the current heading is folded away, the nearest heading above it that is still showing is highlighted in its place.

## [0.13.1] - 2026-12-09

### Fixed
- Editing a heading while the full outline is docked no longer makes the outline scroll away and back (#7). Before, after you changed a heading the outline jumped to the top and then scrolled back to the current heading. It now stays where it is, and rows rebuilt while the panel is open no longer fade in.

## [0.13.0] - 2026-12-08

### Added
- Drag a heading in the full outline to move its whole section, subheadings and text included, like the core outline (#6). An accent line shows where it will land; drop below the last row to move it to the end of the note. Heading levels stay as they are. The blank lines between sections travel with the section, so none are left behind where it was and it doesn't run into its new neighbours; notes written without blank lines, frontmatter, and a missing final newline are kept as they were. In editing view one undo puts everything back. Esc cancels the drag, and a press that barely moves is still a click. Desktop only, with a mouse.

## [0.12.0] - 2026-12-08

### Added
- Support for H7–H12 headings from the Extended Headings plugin (user feedback): the rail and the full outline list them down to H12, indented level by level; "Panel depth" goes up to 12; with "Show headings in their heading style" H7–H12 use the color, weight and size set in that plugin; level tags go up to H12. If "Panel depth" or "Levels shown for other headings" was at its old maximum (6, meaning all), it becomes the new maximum, 12.


## [0.11.1] - 2026-12-08

### Fixed
- With "Keep the full outline open" on, the background left on a heading by hovering it stayed there after the pointer moved away (#5). It now clears when the pointer leaves the panel; while you are moving through the outline with the keyboard, the selected row keeps it.

## [0.11.0] - 2026-12-08

### Added
- The highlighted heading follows the cursor (#4): in editing view, click anywhere in the note (or move the cursor with the keyboard) and the outline highlights the section the cursor is in. Once the cursor scrolls off screen, the highlight goes back to following the scroll position, and after you click a heading in the outline it follows that heading instead of the old cursor.
- The current heading scrolls to the middle of the panel (#4), so in a long outline you don't have to search for where you are. When the pointer is over the panel the row you are about to click is left in place. Opening the outline with the command also centers the current heading.
- "Font size" setting for the full outline (11–18 px, default 12.5) (#4). "Show headings in their heading style" still scales each level from this size.
- "Indent guides" setting, off by default (#4): vertical lines under each heading's subheadings, like the ones in the file explorer.
- "Fit width to headings" setting, off by default (#3): each note's panel is as wide as its longest heading needs, up to the panel width setting, so panes side by side can each have their own width.

### Changed
- The current heading in the full outline now has a background tint as well as the accent color, like the core outline, so it stands out even with "Show headings in their heading style" on (#4).
- Dragging the docked panel's edge now resizes only that pane (#3): panes side by side keep their own widths, and the width is remembered after restarting Obsidian. Double-click the edge to go back to the width in settings. Changing the panel width in settings resets every pane to it.

## [0.10.0] - 2026-11-23

### Added
- Quieter rail options (the rail felt distracting, per the user group): "Dash length" shortens the rail's dashes (4–16 px, default 12), and "Hide the rail until the pointer is near" keeps it invisible until the pointer comes near that edge of the note; an open panel shows as usual. Not on phones and tablets, which have no hover.
- With "Keep the full outline open" on, drag the panel's inner edge to resize it, like the divider between split panes in Obsidian; it works with a finger on phones and tablets too. The width is saved to the Panel width setting, and double-clicking the edge resets it (suggested in the user group). The setting's range is now 140–600.

### Fixed
- On tablets in split screen, "Keep the full outline open" was unreliable: after jumping to a heading and scrolling a little, the outline closed but the note still left room for it (reported in the user group). Split screen narrows the window and Obsidian switches to its phone layout, which the plugin took for a phone; it now checks the device's screen, so tablets keep the outline open in split screen, and the panel and the note's spacing update together when the window size changes.

## [0.9.0] - 2026-11-17

### Added
- Long-press the rail on phones and tablets to drag through the outline (user suggestion): the dashes ripple under your finger, the heading name floats beside it, and the note scrolls to that section as you slide up and down — like a scrollbar with a table of contents. Lift your finger to stay there.

### Changed
- On touch screens, a quick tap on the rail no longer jumps to a heading, so brushing the rail while scrolling the note doesn't send you elsewhere. Swiping that starts on the rail still scrolls the note as usual.

## [0.8.2] - 2026-11-17

### Fixed
- On desktop, after opening the outline from the search box (or the magnifier or a command), clicking the note or anywhere else didn't close the panel — only Esc did (user report). Clicking outside the outline now closes it and clears the search, as on mobile. A docked outline still stays open; with "Keep the outline open after clicking", clicking a heading keeps it open and clicking the note closes it.

## [0.8.1] - 2026-11-17

### Changed
- Renamed to gogoga Outline (capitalized) to match the other gogoga plugins. The plugin id is unchanged, so settings and hotkeys carry over.

## [0.8.0] - 2026-11-17

### Added
- "Fold arrows" setting (off by default, suggested by RainyGrass in #2): headings with subheadings get an arrow in the full outline and everything starts unfolded; click to fold or unfold that section, double-click to unfold everything under it. Folds last while the note stays open.
- "Levels shown for other headings" has an "All" option, so with "Expand only the current heading" on the rest of the outline can stay unfolded except for the arrows you click.

### Fixed
- Searching headings on phones (#2, reported by RainyGrass):
  - When the keyboard came up the panel ran off the screen and the search box went out of sight above it. On phones the panel now sits below the title bar, keeps clear of the bottom navigation bar and the keyboard, shrinks with the visible area, and keeps the search box at the top.
  - The panel couldn't be closed after hiding the keyboard. Tapping outside it now closes it; hiding just the keyboard leaves it open so you can keep scrolling the results.
  - Switching to another note kept the previous note's search open. Switching now closes the panel and clears the search (with the outline kept open, it only clears the search).
  - Lag: editing text without touching headings no longer rebuilds the whole outline; the rail is no longer rebuilt on every frame of the keyboard animation; search results are reused, so each keystroke only updates the rows that changed, without starting transitions on hundreds of rows.
  - Touching the rail on a touch screen no longer pops up the section preview.
- Matches marked on the rail during a search are no longer lost when the rail is rebuilt (for example after the window height changes).
- Turning the plugin on made the full outline flash and slide away, and the first note opened after Obsidian started could lose the buttons at its top right, leaving a blank strip (#2, reported by RainyGrass). The stylesheet arrived a moment after the outline was built, so the unstyled outline briefly spread across the note. The outline now stays hidden until its styles are in.

## [0.7.0] - 2026-11-16

### Added
- Search headings (#2): a search box at the top of the full outline keeps only the matching headings, with their parent headings shown lighter; matched text is highlighted and the count shown. All words must appear, case is ignored, and headings deeper than the panel's level limit are searched too; the matching dashes on the rail turn accent-colored. Hover the rail and click the magnifier at its top, use the `Search headings` command, or just type while the panel has focus. ↓/↑ move between matches, Enter jumps, Esc clears and then closes.
- Setting "Show heading levels" (off by default): puts H1, H2, H3… in front of each row of the full outline.

### Fixed
- After opening the panel with the `Toggle global outline` command, focus sometimes went back to the note, so the arrow keys and Enter didn't reach the panel.

## [0.6.0] - 2026-11-14

### Added
- Setting "Show headings in their heading style" (off by default, #2): each row of the full outline takes the color, weight and font your theme sets for that heading level, and grows slightly with the level, so levels are easy to tell apart; the row you're reading keeps the accent color.

## [0.5.1] - 2026-11-14

### Fixed
- In large notes with hundreds of headings, the rail grew taller than the window so later headings were out of reach, hovering over it stuttered, and clicks in the gaps between dashes did nothing, so fast clicks often missed (#2). The rail now always fits in the pane: when headings don't fit, only higher-level headings get a dash and hidden ones count toward the dash above them; if even the top level doesn't fit, the dashes pack closer. A click anywhere on the rail jumps to the nearest dash, and moving the mouse only updates the dashes near it. Notes with few headings work as before.

## [0.5.0] - 2026-11-08

### Added
- **Keep the full outline open** setting (off by default): the full outline stays open at the edge of the note instead of the rail, like a docked outline panel, and the note makes room for it. Clicking a heading scrolls to it and Esc doesn't close it. Not on phones. (#1)

## [0.4.2] - 2026-10-31

### Fixed
- In a note under one single top heading, setting "Levels shown for other headings" to 1 or 2 looked the same, since that heading is everyone's parent and always open. It now counts as the title and levels count from the headings below it: 1 shows only the second-level headings, 2 shows down to the third level.

## [0.4.1] - 2026-10-31

### Changed
- "Expand only the current section" is now "Expand only the current heading": sections used to be split by top-level heading, so a note with a single top heading was always fully expanded. Now only the heading you're reading and the headings above it open, and the rest fold down to "Levels shown for other headings".

## [0.4.0] - 2026-10-31

### Added
- "Keep the outline open after clicking" setting: clicking a heading scrolls to it and leaves the outline open; close it with Esc or the command. While it's open, the section you're reading stays in view as you scroll.
- "Expand only the current section" setting: the section you're reading (or just clicked) is expanded all the way, and other sections show only their top headings ("Levels shown for other sections" sets how many). Arrows in front of headings expand or collapse one level on click and the whole branch on double-click; ←/→ do the same when the outline has keyboard focus. The row you click stays where it is when the list around it opens or closes.
- "Show full titles" setting: long headings wrap onto more lines instead of being cut off.
- Formulas in headings render as formulas in the outline and in section previews.

## [0.3.0] - 2026-10-21

### Added
- Commands to toggle the gogoga theme's focus mode and hover highlight, so they can have hotkeys.

## [0.2.1] - 2026-10-18

### Added
- Funding link.

## [0.2.0] - 2026-10-15

### Added
- English and Simplified Chinese interface, following Obsidian's language.
- English README with a Simplified Chinese translation.

## [0.1.1] - 2026-10-15

### Changed
- README demo GIF.

## [0.1.0] - 2026-10-14

First public release.

### Added
- A heading rail at the editor edge: one dash per heading, with the current section highlighted.
- A dock-style wave on hover, a preview card for the section under the pointer, and click to jump to the heading.
- Rest the pointer on the rail to unfold the whole outline; a command opens it pinned with keyboard navigation.
- Accurate jumps in both reading and editing mode, with one rail per pane.

[Unreleased]: https://github.com/JackWeiGogoga/gogoga-outline/compare/0.17.2...HEAD
[0.17.2]: https://github.com/JackWeiGogoga/gogoga-outline/compare/0.17.1...0.17.2
[0.17.1]: https://github.com/JackWeiGogoga/gogoga-outline/compare/0.17.0...0.17.1
[0.17.0]: https://github.com/JackWeiGogoga/gogoga-outline/compare/0.16.2...0.17.0
[0.16.2]: https://github.com/JackWeiGogoga/gogoga-outline/compare/0.16.1...0.16.2
[0.16.1]: https://github.com/JackWeiGogoga/gogoga-outline/compare/0.16.0...0.16.1
[0.16.0]: https://github.com/JackWeiGogoga/gogoga-outline/compare/0.15.1...0.16.0
[0.15.1]: https://github.com/JackWeiGogoga/gogoga-outline/compare/0.15.0...0.15.1
[0.15.0]: https://github.com/JackWeiGogoga/gogoga-outline/compare/0.14.1...0.15.0
[0.14.1]: https://github.com/JackWeiGogoga/gogoga-outline/compare/0.14.0...0.14.1
[0.14.0]: https://github.com/JackWeiGogoga/gogoga-outline/compare/0.13.1...0.14.0
[0.13.1]: https://github.com/JackWeiGogoga/gogoga-outline/compare/0.13.0...0.13.1
[0.13.0]: https://github.com/JackWeiGogoga/gogoga-outline/compare/0.12.0...0.13.0
[0.12.0]: https://github.com/JackWeiGogoga/gogoga-outline/compare/0.11.1...0.12.0
[0.11.1]: https://github.com/JackWeiGogoga/gogoga-outline/compare/0.11.0...0.11.1
[0.11.0]: https://github.com/JackWeiGogoga/gogoga-outline/compare/0.10.0...0.11.0
[0.10.0]: https://github.com/JackWeiGogoga/gogoga-outline/compare/0.9.0...0.10.0
[0.9.0]: https://github.com/JackWeiGogoga/gogoga-outline/compare/0.8.2...0.9.0
[0.8.2]: https://github.com/JackWeiGogoga/gogoga-outline/compare/0.8.1...0.8.2
[0.8.1]: https://github.com/JackWeiGogoga/gogoga-outline/compare/0.8.0...0.8.1
[0.8.0]: https://github.com/JackWeiGogoga/gogoga-outline/compare/0.7.0...0.8.0
[0.7.0]: https://github.com/JackWeiGogoga/gogoga-outline/compare/0.6.0...0.7.0
[0.6.0]: https://github.com/JackWeiGogoga/gogoga-outline/compare/0.5.1...0.6.0
[0.5.1]: https://github.com/JackWeiGogoga/gogoga-outline/compare/0.5.0...0.5.1
[0.5.0]: https://github.com/JackWeiGogoga/gogoga-outline/compare/0.4.2...0.5.0
[0.4.2]: https://github.com/JackWeiGogoga/gogoga-outline/compare/0.4.1...0.4.2
[0.4.1]: https://github.com/JackWeiGogoga/gogoga-outline/compare/0.4.0...0.4.1
[0.4.0]: https://github.com/JackWeiGogoga/gogoga-outline/compare/0.3.0...0.4.0
[0.3.0]: https://github.com/JackWeiGogoga/gogoga-outline/compare/0.2.1...0.3.0
[0.2.1]: https://github.com/JackWeiGogoga/gogoga-outline/compare/0.2.0...0.2.1
[0.2.0]: https://github.com/JackWeiGogoga/gogoga-outline/compare/0.1.1...0.2.0
[0.1.1]: https://github.com/JackWeiGogoga/gogoga-outline/compare/0.1.0...0.1.1
[0.1.0]: https://github.com/JackWeiGogoga/gogoga-outline/releases/tag/0.1.0
