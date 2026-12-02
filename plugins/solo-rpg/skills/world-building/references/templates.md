# Campaign File Formats

All files live in the campaign folder shown by `campaign_load`. Keep them scannable: headings, bullets, short paragraphs. The player may read every file except `gm-secrets.md` (they can choose to avoid spoilers).

## world.md
```markdown
# <Campaign> — World

## Canon at a glance
- 5–10 bullets: the most important facts (setting premise, magic rule, the big tension, the starting place).

## Overview
## Tone & Themes
## Cosmology, Magic & Technology
## Regions & Locations
### <Region>
- **<Location>** — one-line hook. Notable features; who's there; what's going on.
## Factions & Powers
### <Faction>
- **Goal:** · **Methods:** · **Leader:** · **Resources:** · **Weakness:** · **Stance toward PC:** · **Relations:**
## History & Legends
- **<Era/Event>** — what happened and why it still matters.
## Culture, Customs & Everyday Life
## Bestiary & Threats (optional)
```

## story.md
```markdown
# <Campaign> — Story

## Campaign Frame
- Structure: sandbox / story arc / episodic · Expected length:
- Central conflict:
- What the protagonist wants:
- What happens if they do nothing:

## Inciting Incident
## Arcs & Fronts
### <Front name> (clock cN)
- Driving force · Goal · Stages of the plan (mirror the clock) · Signs the PC might notice
## Threads (narrative notes)
- tN <title> — background, leads, who's involved
## Milestones Reached
- Session N: <what was achieved>
```

## npcs.md
```markdown
### <Name>
- **Role / where found:**
- **Look & voice:** one visual detail, one verbal tic
- **Wants:** · **Fears:**
- **Attitude toward PC:** (and why)
- **Status:** alive / missing / dead · **Location now:**
- **History with PC:** session notes
- **Stats (if relevant):** e.g. "Veteran: AC 17, HP 58, +5 longsword 2×/turn"
```

## gm-secrets.md
```markdown
## Hidden Truths
### <Secret>
- **The truth:**
- **Clues (≥3):** 1. … (where/how found) 2. … 3. …
- **Revealed?** no / partially (session N) / yes
## Antagonist Plans
- Stage 1 → 2 → 3 (and what triggers each; mirror in clocks)
## Planned Reveals / Twists
## Encounter & Monster Notes
```

## house-rules.md
```markdown
## Optional / House Rules In Use
- Difficulty: standard — death possible when stakes are clear
- Leveling: milestone
- Solo options: NPC companion (Mira), heroic resilience
## Rulings Log
- Session 2: Climbing the collapsing tower uses Athletics with disadvantage (no rule for crumbling surfaces).
```

## log.md
Written by `log_event` and `session`. You can append freeform notes, but prefer the tools so entries stay consistent.
