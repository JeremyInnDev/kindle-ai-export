// Yes/no oracle and inspiration generators for solo play.

import { defaultRng } from './dice.mjs'
import {
  ACTIONS,
  COMPLICATIONS,
  DESCRIPTORS,
  EVENT_FOCUS,
  LOCATION_FEATURES,
  LOOT,
  NPC_MANNERISMS,
  NPC_ROLES,
  NPC_TRAITS,
  NPC_WANTS,
  THEMES,
  TWISTS,
  WEATHER,
  generateName
} from './tables.mjs'

export const LIKELIHOODS = {
  nearly_certain: 90,
  very_likely: 80,
  likely: 65,
  even: 50,
  unlikely: 35,
  very_unlikely: 20,
  nearly_impossible: 10
}

const LIKELIHOOD_ALIASES = {
  certain: 'nearly_certain',
  'almost certain': 'nearly_certain',
  'almost_certain': 'nearly_certain',
  'very likely': 'very_likely',
  probable: 'likely',
  '50/50': 'even',
  'fifty-fifty': 'even',
  even_odds: 'even',
  'even odds': 'even',
  'very unlikely': 'very_unlikely',
  'small chance': 'very_unlikely',
  impossible: 'nearly_impossible',
  'nearly impossible': 'nearly_impossible',
  'almost impossible': 'nearly_impossible'
}

export function normalizeLikelihood(value) {
  if (value === undefined || value === null || value === '') return 'even'
  const key = String(value).trim().toLowerCase()
  if (LIKELIHOODS[key] !== undefined) return key
  const alias = LIKELIHOOD_ALIASES[key] ?? LIKELIHOOD_ALIASES[key.replace(/_/g, ' ')]
  if (alias) return alias
  throw new Error(
    `Unknown likelihood "${value}". Use one of: ${Object.keys(LIKELIHOODS).join(', ')}.`
  )
}

function makePick(rng) {
  return (list) => list[rng(1, list.length) - 1]
}

/**
 * Ask a yes/no question.
 *
 * Roll d100 against the likelihood's target number.
 *  - roll <= target is a "yes"
 *  - the lowest fifth of the yes band is an exceptional "yes, and"
 *  - the highest fifth of the no band is an exceptional "no, and"
 *  - the slice of each band nearest the threshold gives "but"
 *  - matching digits (11, 22, ... 99, 100) trigger a twist / random event
 */
export function askOracle({ question, likelihood, rng = defaultRng } = {}) {
  const key = normalizeLikelihood(likelihood)
  const target = LIKELIHOODS[key]
  const roll = rng(1, 100)
  const yesBand = target
  const noBand = 100 - target
  const exceptionalYes = Math.max(1, Math.ceil(yesBand / 5))
  const exceptionalNo = 100 - Math.max(1, Math.ceil(noBand / 5)) + 1
  const butWidthYes = Math.max(1, Math.ceil(yesBand / 10))
  const butWidthNo = Math.max(1, Math.ceil(noBand / 10))

  let answer
  if (roll <= target) {
    if (roll <= exceptionalYes) answer = 'Yes, and…'
    else if (roll > target - butWidthYes) answer = 'Yes, but…'
    else answer = 'Yes'
  } else if (roll >= exceptionalNo) {
    answer = 'No, and…'
  } else if (roll <= target + butWidthNo) {
    answer = 'No, but…'
  } else {
    answer = 'No'
  }

  const twist = roll === 100 || (roll >= 11 && roll % 11 === 0)
  const result = {
    question: question ?? null,
    likelihood: key,
    target,
    roll,
    answer,
    guidance: ANSWER_GUIDANCE[answer]
  }
  if (twist) result.event = randomEvent({ rng })
  return result
}

const ANSWER_GUIDANCE = {
  'Yes, and…': 'Yes, emphatically: the answer is yes and comes with an extra benefit or intensity.',
  Yes: 'Yes, plainly.',
  'Yes, but…': 'Yes, with a cost, limitation, or complication attached.',
  'No, but…': 'No, but there is a consolation, partial truth, or alternative.',
  No: 'No, plainly.',
  'No, and…': 'No, emphatically: the answer is no and things are worse than expected.'
}

export function randomEvent({ rng = defaultRng } = {}) {
  const pick = makePick(rng)
  const focus = pick(EVENT_FOCUS)
  return {
    focus: focus.name,
    hint: focus.hint,
    meaning: `${pick(ACTIONS)} / ${pick(THEMES)}`
  }
}

export const INSPIRE_TABLES = {
  meaning: 'An action and a theme to interpret ("betray / legacy").',
  descriptor: 'Two adjectives to color a place, object, or person.',
  event: 'A random event: focus + meaning.',
  npc: 'A quick NPC: name, role, trait, want, mannerism.',
  name: 'A neutral fantasy-style name.',
  location: 'A notable feature of a location plus descriptors.',
  complication: 'Something that makes the current situation harder.',
  twist: 'A plot twist to consider (use sparingly).',
  loot: 'An interesting find.',
  weather: 'Current weather.'
}

export function inspire({ table = 'meaning', count = 1, rng = defaultRng } = {}) {
  const pick = makePick(rng)
  const n = Math.max(1, Math.min(10, Number(count) || 1))
  const gen = {
    meaning: () => `${pick(ACTIONS)} / ${pick(THEMES)}`,
    descriptor: () => `${pick(DESCRIPTORS)}, ${pick(DESCRIPTORS)}`,
    event: () => randomEvent({ rng }),
    npc: () => ({
      name: generateName(pick),
      role: pick(NPC_ROLES),
      trait: pick(NPC_TRAITS),
      wants: pick(NPC_WANTS),
      mannerism: pick(NPC_MANNERISMS)
    }),
    name: () => generateName(pick),
    location: () => ({ feature: pick(LOCATION_FEATURES), feel: `${pick(DESCRIPTORS)}, ${pick(DESCRIPTORS)}` }),
    complication: () => pick(COMPLICATIONS),
    twist: () => pick(TWISTS),
    loot: () => pick(LOOT),
    weather: () => pick(WEATHER)
  }[table]
  if (!gen) {
    throw new Error(`Unknown table "${table}". Use one of: ${Object.keys(INSPIRE_TABLES).join(', ')}.`)
  }
  return Array.from({ length: n }, gen)
}
