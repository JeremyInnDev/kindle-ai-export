// Original inspiration tables for solo play. Genre-neutral where possible so
// they work for fantasy, sci-fi, horror, and modern settings alike.

export const ACTIONS = [
  'abandon', 'accuse', 'awaken', 'barter', 'betray', 'bind', 'block', 'break',
  'bury', 'challenge', 'chase', 'claim', 'collapse', 'conceal', 'corrupt', 'court',
  'cross', 'deceive', 'defend', 'defy', 'delay', 'deliver', 'demand', 'descend',
  'destroy', 'divide', 'drain', 'dream', 'empower', 'escape', 'expose', 'falter',
  'feast', 'flee', 'follow', 'forge', 'forgive', 'gather', 'guard', 'guide',
  'harvest', 'haunt', 'heal', 'hide', 'hunt', 'ignite', 'imitate', 'imprison',
  'inherit', 'infiltrate', 'inspire', 'investigate', 'journey', 'judge', 'kindle', 'lure',
  'mend', 'mourn', 'negotiate', 'oppose', 'overthrow', 'pursue', 'question', 'rally',
  'rebuild', 'reclaim', 'recruit', 'release', 'remember', 'repay', 'rescue', 'resist',
  'reveal', 'ruin', 'sabotage', 'sacrifice', 'scatter', 'search', 'seduce', 'seize',
  'sever', 'shelter', 'shift', 'silence', 'smuggle', 'spy', 'steal', 'summon',
  'surrender', 'swear', 'tame', 'test', 'transform', 'trap', 'unite', 'unveil',
  'usurp', 'wager', 'wander', 'warn'
]

export const THEMES = [
  'alliance', 'ambition', 'ancestry', 'balance', 'blood', 'bargain', 'burden', 'ceremony',
  'chaos', 'cure', 'curse', 'debt', 'decay', 'desire', 'destiny', 'disguise',
  'doubt', 'duty', 'echo', 'empire', 'exile', 'faith', 'fame', 'family',
  'fear', 'fire', 'flood', 'freedom', 'frontier', 'gate', 'ghost', 'gold',
  'grief', 'guilt', 'harvest', 'heir', 'home', 'honor', 'hunger', 'idol',
  'illness', 'innocence', 'iron', 'journey', 'justice', 'key', 'knowledge', 'law',
  'legacy', 'lie', 'loyalty', 'machine', 'map', 'mask', 'memory', 'mercy',
  'message', 'mirror', 'monster', 'moon', 'oath', 'omen', 'order', 'pact',
  'path', 'plague', 'power', 'pride', 'prison', 'prophecy', 'refuge', 'relic',
  'revenge', 'rival', 'ruin', 'rumor', 'sacrifice', 'salt', 'secret', 'shadow',
  'silence', 'song', 'storm', 'stranger', 'survival', 'tower', 'trade', 'tradition',
  'treasure', 'trust', 'truth', 'vault', 'vengeance', 'war', 'wealth', 'wilderness',
  'wound', 'youth', 'zeal', 'crown'
]

export const DESCRIPTORS = [
  'abandoned', 'ancient', 'bitter', 'blazing', 'bloodied', 'broken', 'buried', 'calm',
  'cold', 'colossal', 'corrupted', 'crowded', 'cursed', 'delicate', 'desperate', 'dim',
  'distant', 'dripping', 'elegant', 'empty', 'faded', 'feral', 'flickering', 'forbidden',
  'forgotten', 'fragile', 'frozen', 'gilded', 'gleaming', 'grim', 'hidden', 'hollow',
  'humming', 'hungry', 'jagged', 'lonely', 'lush', 'makeshift', 'masked', 'mechanical',
  'misty', 'mournful', 'noisy', 'ornate', 'overgrown', 'pale', 'peaceful', 'rotting',
  'rusted', 'sacred', 'scarred', 'scorched', 'shifting', 'silent', 'smoky', 'sprawling',
  'stained', 'strange', 'sunken', 'tangled', 'tense', 'twisted', 'unstable', 'vast',
  'veiled', 'vibrant', 'warm', 'weathered', 'whispering', 'wild'
]

// d12 focus for a random event / oracle twist.
export const EVENT_FOCUS = [
  { name: 'Distant stir', hint: 'Something happens off-screen that will matter later; hint at it.' },
  { name: 'A familiar face acts', hint: 'An established NPC pursues their own agenda right now.' },
  { name: 'A stranger arrives', hint: 'Introduce a new NPC or creature with its own motive.' },
  { name: 'A thread surges', hint: 'An open thread moves forward, for better or worse.' },
  { name: 'A thread snags', hint: 'An obstacle blocks progress on an open thread.' },
  { name: 'A cost comes due', hint: 'A complication or price lands on the protagonist.' },
  { name: 'An unexpected opening', hint: 'Fortune favors the protagonist: an advantage, ally, or clue.' },
  { name: 'The ground shifts', hint: 'The environment changes: weather, terrain, light, crowd, or time pressure.' },
  { name: 'A faction moves', hint: 'An organization or power makes a visible play.' },
  { name: 'An omen', hint: 'A sign, clue, or mystery appears that raises a new question.' },
  { name: 'Something fails', hint: 'A resource, tool, plan, or promise runs short or breaks.' },
  { name: 'Echo of the past', hint: 'Something from the backstory or an earlier session resurfaces.' }
]

export const NPC_ROLES = [
  'merchant', 'guard', 'scholar', 'priest', 'smuggler', 'farmer', 'noble', 'soldier',
  'healer', 'thief', 'hunter', 'sailor', 'artisan', 'beggar', 'courier', 'innkeeper',
  'mercenary', 'hermit', 'diplomat', 'cultist', 'entertainer', 'engineer', 'outcast', 'child',
  'elder', 'spy', 'pilgrim', 'bounty hunter', 'mystic', 'official'
]

export const NPC_TRAITS = [
  'anxious', 'arrogant', 'blunt', 'charming', 'cheerful', 'cowardly', 'curious', 'devout',
  'distracted', 'dry-humored', 'earnest', 'gossipy', 'greedy', 'grieving', 'guarded', 'honest',
  'impulsive', 'kind', 'meticulous', 'nervous', 'patient', 'proud', 'reckless', 'secretive',
  'stern', 'superstitious', 'suspicious', 'tired', 'vain', 'warm'
]

export const NPC_WANTS = [
  'to pay off a dangerous debt', 'to protect someone they love', 'revenge for an old wrong',
  'to be respected', 'to escape this place', 'to find something lost', 'to hide a past crime',
  'wealth, quickly', 'to prove themselves', 'forgiveness', 'to keep the peace', 'power over a rival',
  'knowledge that is forbidden', 'a quiet life', 'to expose a lie', 'to fulfill an oath',
  'to win someone back', 'to undo a mistake', 'to belong somewhere', 'to survive the season'
]

export const NPC_MANNERISMS = [
  'fidgets with a ring', 'never makes eye contact', 'speaks in a whisper', 'laughs at the wrong moments',
  'quotes old proverbs', 'chews on something constantly', 'overly formal speech', 'taps a rhythm when thinking',
  'smells strongly of smoke', 'constantly glances at the exits', 'hums tunelessly', 'interrupts often',
  'uses your name too much', 'has an elaborate tattoo they touch', 'speaks of themselves in third person',
  'answers questions with questions', 'carries a small animal', 'wears far too much jewelry',
  'keeps a ledger of favors', 'has a nervous cough'
]

export const LOCATION_FEATURES = [
  'a collapsed section that forces a detour', 'an altar or shrine to an unknown power', 'signs of a recent struggle',
  'a hidden passage or concealed door', 'a pool, stream, or flooded area', 'a vantage point with a wide view',
  'remains of a previous visitor', 'strange markings or graffiti', 'a source of light or warmth',
  'a sealed container or locked chest', 'an unsettling sound with no source', 'overgrown vegetation or fungus',
  'a narrow bridge or ledge', 'a cache of supplies', 'an occupant who wants to be left alone',
  'a mechanism, lever, or puzzle', 'a lingering smell of something burning', 'a nest or lair',
  'statues or carvings that seem to watch', 'evidence that someone is living here'
]

export const COMPLICATIONS = [
  'an ally is in danger', 'time is shorter than expected', 'the way back is cut off',
  'someone lied about something important', 'a valuable item is lost or damaged', 'reinforcements arrive',
  'the noise attracts attention', 'an innocent is caught in the middle', 'a rival gets there first',
  'the environment becomes hazardous', 'a promise must be broken', 'a trusted tool fails',
  'the real target is somewhere else', 'the authorities take notice', 'an old injury flares up',
  'the price just went up', 'a secret is about to be revealed', 'two goals now conflict',
  'a storm, fire, or flood closes in', 'the protagonist is mistaken for someone else'
]

export const TWISTS = [
  'the villain is trying to prevent something worse', 'the patron is the true threat',
  'the victim staged it', 'the artifact is alive or aware', 'two enemies are secretly working together',
  'the map or information was deliberately wrong', 'an ally has been replaced or controlled',
  'the protagonist has a hidden connection to this', 'the mystery has already been solved by someone else',
  'the monster is protecting something', 'the reward is cursed or tainted', 'the place is not what or when it seems',
  'a dead character is not dead', 'the faction is fracturing from within', 'the prophecy was misread',
  'the real prize is a person, not an object'
]

export const LOOT = [
  'a pouch of coins stamped with an unfamiliar face', 'a letter sealed with wax and never delivered',
  'a finely made but damaged weapon', 'a vial of unknown liquid', 'a map with one location circled',
  'a key with no obvious lock', 'a gemstone that is warm to the touch', 'a journal with the last pages torn out',
  'a holy symbol of a forgotten faith', 'rations and a waterskin', 'a small music box that still plays',
  'a signet ring of a noble house', 'tools of a specific trade', 'a bundle of rare herbs',
  'a carved figurine of an animal', 'a contract with a name left blank', 'a lantern that never seems to run out',
  'a scrap of cloth bearing a faction emblem', 'a compass that does not point north', 'a debt marker owed by someone powerful'
]

export const WEATHER = [
  'clear and still', 'bright and hot', 'overcast and humid', 'light drizzle', 'heavy rain',
  'thick fog', 'gusting wind', 'thunderstorm building', 'cold and crisp', 'snow flurries',
  'sleet and freezing wind', 'eerie calm, unnaturally quiet'
]

// Syllables for a neutral fantasy-ish name generator.
const NAME_START = [
  'Al', 'Bar', 'Cal', 'Dor', 'El', 'Fen', 'Gar', 'Hal', 'Is', 'Jor', 'Kae', 'Lor', 'Mar', 'Nim',
  'Or', 'Per', 'Quin', 'Ros', 'Sel', 'Tor', 'Ul', 'Val', 'Wen', 'Yar', 'Zel', 'Bri', 'Cor', 'Dra',
  'Eth', 'Ilv', 'Mor', 'Tam', 'Ser', 'Ash', 'Kel'
]
const NAME_MID = ['a', 'e', 'i', 'o', 'u', 'ae', 'ia', 'ul', 'en', 'ar', 'is', 'or', '', '', '']
const NAME_END = [
  'dan', 'wyn', 'ric', 'mir', 'thas', 'lin', 'ra', 'sa', 'na', 'vin', 'dor', 'rek', 'is', 'eth',
  'wen', 'ka', 'ros', 'mund', 'iel', 'ane', 'ott', 'ell', 'ix', 'yn', 'ard'
]
const SURNAME_A = [
  'Ash', 'Black', 'Bright', 'Cold', 'Dusk', 'Ember', 'Frost', 'Gold', 'Gray', 'Hollow', 'Iron',
  'Long', 'Marsh', 'Moon', 'Oak', 'Raven', 'Red', 'Salt', 'Silver', 'Stone', 'Storm', 'Thorn',
  'Vale', 'Wild', 'Wind'
]
const SURNAME_B = [
  'brook', 'crest', 'fall', 'field', 'ford', 'hand', 'hart', 'hill', 'mere', 'ridge', 'row',
  'shaw', 'song', 'stead', 'water', 'well', 'wood', 'ward', 'mantle', 'weaver'
]

export function generateName(pick) {
  const first = pick(NAME_START) + pick(NAME_MID) + pick(NAME_END)
  return `${first} ${pick(SURNAME_A)}${pick(SURNAME_B)}`
}
