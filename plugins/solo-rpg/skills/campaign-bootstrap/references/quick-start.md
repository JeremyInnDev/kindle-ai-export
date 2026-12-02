# Quick Start

Target: playing within a few minutes, with at most **two questions** before character choice. If the arguments already contain the system and/or vibe, ask nothing for those.

## Questions
1. **System** (if not given): D&D 5e · Pathfinder 2e · Wayfarer 2d6 (rules-light) · Other. Use default variants.
2. **Vibe** (one question; if `AskUserQuestion` is available, offer four and let "Other" capture custom ideas):
   - *Classic adventure* — heroic fantasy, dungeons, dragons, daring rescues.
   - *Dark & gritty* — grim stakes, moral choices, scarce resources.
   - *Mystery & intrigue* — secrets, politics, investigation.
   - *Weird & wondrous* — strange magic, unusual places, surprising cultures.
   (For Wayfarer 2d6 or Other, the vibe can also be sci-fi, horror, modern, post-apocalyptic, etc.)

Defaults: difficulty `standard`, dice `show`, narration `medium`, rules help `explain_when_relevant`, milestone leveling, level 1 (Wayfarer level 1), no lines/veils unless the player mentions any.

## Generate (don't ask)
Create a campaign with `campaign_create` (generate an evocative name), then write:
- **Pitch** (3–4 sentences) with one distinctive, specific hook — avoid generic "evil lord threatens kingdom". Use `inspire meaning` or `twist` for a spark if helpful.
- **Starting location** with 2–3 notable features and one place to go next.
- **Inciting incident already in motion** (something is happening as play begins).
- **3 NPCs:** a likely ally (who could join as a companion), a complication (rival, suspicious official), and a mystery figure. Use `inspire npc` for variety.
- **2–3 threads** (`thread add`) and **1 danger clock** (`clock add`, 4–6 segments).
- **GM secrets:** what's really going on behind the incident + 3 clues.
- **House rules:** note the defaults above.
Keep `world.md` short (a screen or less); it will grow during play.

## Character: three pregenerated options
Present three ready-to-play characters built for this hook, each with a different playstyle (e.g. a frontline fighter, a skillful/sneaky type, a magic user or support):
- Name, ancestry/species, class/calling, level
- One-line concept and why they're caught up in the inciting incident
- Signature move or ability
- Key numbers: HP, AC/defense, best skills
Offer them via `AskUserQuestion` (three options; "Other" lets the player describe their own concept or say "surprise me"). If they describe their own, build it quickly with sensible defaults and show the result.

Then build the chosen character fully per the system's `character-creation` topic (standard array / recommended choices, class starting equipment), save with `character_set`, resolve warnings, and show the sheet briefly (not the full JSON).

## Launch
Set the scene, `session start`, give the short primer, and open **in medias res** — the protagonist is already in the middle of the inciting incident, with an immediate choice to make. Mention once that preferences (difficulty, dice visibility, narration length, content limits) can be changed any time.
