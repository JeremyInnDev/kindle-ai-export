# Bring Your Own

The player has material already: a setting, a character, a rules system, or a campaign in progress. Your job is to bring it in faithfully, fill gaps, and get playing.

## Ask what they're bringing (multi-select)
- **A setting** — their own notes/files, or a published setting they name.
- **A character** — a sheet (text, file, or image), or a description.
- **A system** — a published system they own, or homebrew rules.
- **A campaign in progress** — notes or logs from elsewhere.
Ask for files or pasted text. Read every provided file completely before summarizing.

## Setting
- Summarize into `world.md` / `story.md` / `npcs.md` in your own words, organized under the template headings. Don't copy long passages verbatim — capture what's needed to run the game.
- For a published setting the player names: use what they tell you plus general knowledge, flag anything you're unsure of, and ask whether they want strict canon or freedom to diverge. Record the answer in `house-rules.md`.
- Identify gaps (starting location, current conflict, protagonist's place) and fill them via a few Guided-style questions.

## Character
- Transcribe into `character_set` using the recommended shape. Recompute derived numbers to verify them.
- Validate against the system's `character-creation` topic. If something looks illegal or miscalculated, show the difference and ask whether to fix it or keep it as a house rule.
- Convert backstory into threads and NPCs.

## System
- Follow the `custom-system` skill's "adapt an existing system" workflow: choose the closest engine, write `system/system.json` and concise `system/rules/*.md` summaries from the player's material, and confirm the critical rules with them.

## Campaign in progress
- Read the notes/logs; write a "Previously…" recap into `session end`-style `last_recap` (use `session {action:"end", recap}` after creating the campaign, or record it in `log.md`), set the current scene, open threads and clocks, and restore the character's current state (HP, resources, conditions, inventory).
- Ask the player to confirm the recap and anything ambiguous before resuming.

Then continue with the bootstrap skill's Step 7 (launch).
