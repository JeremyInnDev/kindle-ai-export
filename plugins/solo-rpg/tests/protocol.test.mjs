// End-to-end tests of the MCP stdio server and the SessionStart hook.
import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { after, test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { CampaignStore } from '../lib/store.mjs'
import { FIGHTER_5E, tempHome } from './helpers.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const homes = []
after(() => homes.forEach((h) => fs.rmSync(h, { recursive: true, force: true })))

function startServer(env) {
  const child = spawn(process.execPath, [path.join(ROOT, 'mcp', 'server.mjs')], { env: { ...process.env, ...env }, stdio: ['pipe', 'pipe', 'pipe'] })
  let buf = ''
  const waiting = new Map()
  child.stdout.on('data', (chunk) => {
    buf += chunk
    let idx
    while ((idx = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, idx)
      buf = buf.slice(idx + 1)
      if (!line.trim()) continue
      const msg = JSON.parse(line)
      waiting.get(msg.id)?.(msg)
      waiting.delete(msg.id)
    }
  })
  let nextId = 1
  const request = (method, params) =>
    new Promise((resolve, reject) => {
      const id = nextId++
      const timer = setTimeout(() => reject(new Error(`timeout waiting for ${method}`)), 5000)
      waiting.set(id, (msg) => {
        clearTimeout(timer)
        resolve(msg)
      })
      child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`)
    })
  const notify = (method, params) => child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', method, params })}\n`)
  return { child, request, notify, close: () => child.stdin.end() }
}

test('MCP server: initialize, list tools, call tools', async () => {
  const home = tempHome()
  homes.push(home)
  const s = startServer({ SOLO_RPG_HOME: home })
  try {
    const init = await s.request('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '0' } })
    assert.equal(init.result.protocolVersion, '2025-06-18')
    assert.ok(init.result.capabilities.tools)
    assert.equal(init.result.serverInfo.name, 'solo-rpg')
    s.notify('notifications/initialized')

    const list = await s.request('tools/list', {})
    const names = list.result.tools.map((t) => t.name)
    for (const n of ['roll', 'check', 'oracle', 'get_rules', 'campaign_create', 'campaign_load', 'character_adjust', 'combat', 'rest']) {
      assert.ok(names.includes(n), `missing tool ${n}`)
    }
    for (const t of list.result.tools) {
      assert.equal(t.inputSchema.type, 'object', `${t.name} schema`)
      assert.ok(t.description.length > 20, `${t.name} description`)
    }

    const roll = await s.request('tools/call', { name: 'roll', arguments: { expression: '2d6+1' } })
    assert.match(roll.result.content[0].text, /2d6/)
    assert.ok(!roll.result.isError)

    const created = await s.request('tools/call', { name: 'campaign_create', arguments: { name: 'Stdio Test', system: 'dnd5e' } })
    assert.match(created.result.content[0].text, /stdio-test/)
    assert.ok(fs.existsSync(path.join(home, 'campaigns', 'stdio-test', 'campaign.json')))

    const bad = await s.request('tools/call', { name: 'roll', arguments: { expression: '???' } })
    assert.equal(bad.result.isError, true)

    const missing = await s.request('nonexistent/method', {})
    assert.equal(missing.error.code, -32601)
    const ping = await s.request('ping', {})
    assert.deepEqual(ping.result, {})
  } finally {
    s.close()
  }
})

test('SessionStart hook: silent without a campaign, briefing with one', () => {
  const project = tempHome()
  homes.push(project)
  const hook = path.join(ROOT, 'scripts', 'session-start.mjs')
  const env = { ...process.env, SOLO_RPG_HOME: '', CLAUDE_PROJECT_DIR: '' }
  delete env.SOLO_RPG_HOME
  delete env.CLAUDE_PROJECT_DIR

  const silent = spawnSync(process.execPath, [hook], { input: JSON.stringify({ cwd: project, source: 'startup' }), env, encoding: 'utf8' })
  assert.equal(silent.status, 0)
  assert.equal(silent.stdout, '')

  const store = new CampaignStore(path.join(project, 'solo-rpg'))
  store.createCampaign({ name: 'Hooked', system: 'dnd5e', variant: '2024' })
  store.writeCharacter('hooked', FIGHTER_5E)

  const brief = spawnSync(process.execPath, [hook], { input: JSON.stringify({ cwd: project, source: 'startup' }), env, encoding: 'utf8' })
  const out = JSON.parse(brief.stdout)
  assert.equal(out.hookSpecificOutput.hookEventName, 'SessionStart')
  assert.match(out.hookSpecificOutput.additionalContext, /Hooked/)
  assert.match(out.hookSpecificOutput.additionalContext, /Kael/)

  const compact = spawnSync(process.execPath, [hook], { input: JSON.stringify({ cwd: project, source: 'compact' }), env, encoding: 'utf8' })
  const ctx = JSON.parse(compact.stdout).hookSpecificOutput.additionalContext
  assert.match(ctx, /CONTEXT WAS JUST COMPACTED/)
  assert.match(ctx, /Rules that must always be applied correctly/)
  assert.match(ctx, /Campaign files/)
})
