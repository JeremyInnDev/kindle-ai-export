---
description: Ask a rules question for your campaign's system (answered from the rules references, with house rules applied)
argument-hint: "<rules question>"
---

Answer this rules question for the active campaign: $ARGUMENTS

1. Find the relevant topic(s) with `get_rules` (index first if unsure) for the campaign's system and variant. If no campaign is active, ask which system (or infer it from the question) and use `get_rules {system, topic}`.
2. Answer plainly: the rule, the numbers, and how it applies to the current situation if a game is in progress. Note where the 2014/2024 or Remaster/legacy rules differ only if relevant.
3. If the references don't cover it, say so, offer a fair ruling (marked as a ruling), and with the player's agreement record it in `house-rules.md`.
4. For a complex or multi-part question, you may delegate the research to the `rules-arbiter` agent, giving it the full situation, then relay its ruling.
