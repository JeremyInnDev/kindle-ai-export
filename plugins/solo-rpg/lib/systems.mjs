// Game system registry: built-in systems live in skills/<id>/system.json with
// rules references in skills/<id>/references/*.md. Custom systems live inside a
// campaign at <campaign>/system/system.json with rules in <campaign>/system/rules/.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { ENGINES } from './engines.mjs'

export const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SKILLS_DIR = path.join(PLUGIN_ROOT, 'skills')
const PRESETS_DIR = path.join(SKILLS_DIR, 'custom-system', 'presets')

function readJsonFile(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'))
}

let builtinCache = null

export function builtinSystems() {
  if (builtinCache) return builtinCache
  const out = {}
  for (const entry of fs.readdirSync(SKILLS_DIR, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue
    const file = path.join(SKILLS_DIR, entry.name, 'system.json')
    if (!fs.existsSync(file)) continue
    const def = readJsonFile(file)
    out[def.id] = { ...def, builtin: true, rules_dir: path.join(SKILLS_DIR, entry.name, 'references') }
  }
  builtinCache = out
  return out
}

export function listPresets() {
  if (!fs.existsSync(PRESETS_DIR)) return []
  return fs
    .readdirSync(PRESETS_DIR, { withFileTypes: true })
    .filter((e) => e.isDirectory() && fs.existsSync(path.join(PRESETS_DIR, e.name, 'system.json')))
    .map((e) => {
      const def = readJsonFile(path.join(PRESETS_DIR, e.name, 'system.json'))
      return { preset: e.name, name: def.name, engine: def.engine, summary: def.summary ?? '' }
    })
}

/** Copy a preset (system.json + rules/) into a campaign's system/ directory. */
export function installPreset(preset, campaignDir) {
  const src = path.join(PRESETS_DIR, preset)
  if (!fs.existsSync(path.join(src, 'system.json'))) {
    const known = listPresets().map((p) => p.preset)
    throw new Error(`Unknown preset "${preset}". Known presets: ${known.join(', ') || 'none'}.`)
  }
  const dest = path.join(campaignDir, 'system')
  fs.cpSync(src, dest, { recursive: true })
  return dest
}

/** Write a blank custom system skeleton for the agent to fill in. */
export function installCustomSkeleton(campaignDir, { name, engine } = {}) {
  const dest = path.join(campaignDir, 'system')
  fs.mkdirSync(path.join(dest, 'rules'), { recursive: true })
  const templateFile = path.join(SKILLS_DIR, 'custom-system', 'references', 'system-template.json')
  const template = readJsonFile(templateFile)
  template.name = name || template.name
  if (engine) template.engine = engine
  const sysFile = path.join(dest, 'system.json')
  if (!fs.existsSync(sysFile)) fs.writeFileSync(sysFile, `${JSON.stringify(template, null, 2)}\n`)
  const core = path.join(dest, 'rules', 'core.md')
  if (!fs.existsSync(core)) {
    fs.writeFileSync(
      core,
      `# ${template.name} — Core Rules\n\n_Describe the core resolution mechanic, what stats mean, and how outcomes are narrated._\n`
    )
  }
  return dest
}

export function loadSystem(campaign, campaignDir) {
  const builtins = builtinSystems()
  let sys
  if (builtins[campaign.system]) {
    sys = { ...builtins[campaign.system] }
  } else {
    const file = path.join(campaignDir, 'system', 'system.json')
    if (!fs.existsSync(file)) {
      throw new Error(
        `Campaign uses system "${campaign.system}" but ${file} does not exist. Create it (see the custom-system skill) or switch systems.`
      )
    }
    sys = { ...readJsonFile(file), builtin: false, rules_dir: path.join(campaignDir, 'system', 'rules') }
  }
  const variantKey = campaign.variant ?? sys.default_variant ?? null
  const variant = variantKey && sys.variants ? sys.variants[variantKey] : null
  sys.variant = variantKey
  sys.variant_label = variant?.label ?? null
  sys.critical_rules = [...(sys.critical_rules ?? []), ...(variant?.critical_rules ?? [])]
  sys.engine_options = { ...(sys.engine_options ?? {}), ...(variant?.engine_options ?? {}) }
  // Variant-specific replacements for top-level fields (e.g. stats stored as scores vs modifiers).
  Object.assign(sys, variant?.overrides ?? {})
  return sys
}

export function validateSystemDef(def) {
  const problems = []
  if (!def.name) problems.push('system.json needs a "name".')
  if (!def.engine) problems.push('system.json needs an "engine" (or "none" to use only free-form rolls).')
  else if (def.engine !== 'none' && !ENGINES[def.engine]) {
    problems.push(`Unknown engine "${def.engine}". Known: ${Object.keys(ENGINES).join(', ')}, none.`)
  }
  return problems
}

export function ruleTopics(sys) {
  const topics = { ...(sys.topics ?? {}) }
  if (sys.rules_dir && fs.existsSync(sys.rules_dir)) {
    for (const f of fs.readdirSync(sys.rules_dir)) {
      if (!f.endsWith('.md')) continue
      const key = f.replace(/\.md$/, '')
      if (!topics[key]) topics[key] = firstHeading(path.join(sys.rules_dir, f)) ?? key
    }
  }
  return topics
}

function firstHeading(file) {
  try {
    const line = fs
      .readFileSync(file, 'utf8')
      .split('\n')
      .find((l) => l.startsWith('#'))
    return line ? line.replace(/^#+\s*/, '') : null
  } catch {
    return null
  }
}

export function matchTopic(sys, topic) {
  const topics = Object.keys(ruleTopics(sys))
  const q = String(topic ?? '')
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, '-')
  if (!q) return null
  if (topics.includes(q)) return q
  const aliases = sys.topic_aliases ?? {}
  for (const [alias, target] of Object.entries(aliases)) {
    if (alias === q && topics.includes(target)) return target
  }
  const starts = topics.find((t) => t.startsWith(q) || q.startsWith(t))
  if (starts) return starts
  const contains = topics.find((t) => t.includes(q) || q.includes(t))
  if (contains) return contains
  for (const [alias, target] of Object.entries(aliases)) {
    if ((alias.includes(q) || q.includes(alias)) && topics.includes(target)) return target
  }
  return null
}

export function ruleText(sys, topic) {
  const key = matchTopic(sys, topic)
  if (!key) return null
  const file = path.join(sys.rules_dir, `${key}.md`)
  if (!fs.existsSync(file)) return null
  return { topic: key, file, text: fs.readFileSync(file, 'utf8') }
}
