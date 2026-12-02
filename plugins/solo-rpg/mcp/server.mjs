#!/usr/bin/env node
// Minimal, dependency-free MCP server (JSON-RPC 2.0 over stdio, newline-delimited).

import readline from 'node:readline'

import { CampaignStore, resolveHome } from '../lib/store.mjs'
import { callTool, createContext, TOOLS } from '../lib/tools.mjs'

const SERVER_INFO = { name: 'solo-rpg', version: '0.1.0' }
const DEFAULT_PROTOCOL = '2025-06-18'

const store = new CampaignStore(resolveHome())
const ctx = createContext({ store })

const INSTRUCTIONS = `Solo RPG game-master tools. Campaign data folder: ${store.home}.
Use roll/check for every die roll (never invent results), get_rules before adjudicating uncertain rules,
character_adjust/rest/combat for all mechanical state changes, and log_event/thread/clock/campaign_update
to keep the campaign record current. Start play with campaign_load (or /solo-rpg:start for a new campaign).`

function send(msg) {
  process.stdout.write(`${JSON.stringify(msg)}\n`)
}

function reply(id, result) {
  send({ jsonrpc: '2.0', id, result })
}

function fail(id, code, message) {
  send({ jsonrpc: '2.0', id, error: { code, message } })
}

async function handle(msg) {
  const { id, method, params } = msg
  const isRequest = id !== undefined && id !== null
  switch (method) {
    case 'initialize':
      return reply(id, {
        protocolVersion: params?.protocolVersion ?? DEFAULT_PROTOCOL,
        capabilities: { tools: { listChanged: false } },
        serverInfo: SERVER_INFO,
        instructions: INSTRUCTIONS
      })
    case 'notifications/initialized':
    case 'notifications/cancelled':
      return
    case 'ping':
      return reply(id, {})
    case 'tools/list':
      return reply(id, {
        tools: TOOLS.map(({ name, description, inputSchema }) => ({ name, description, inputSchema }))
      })
    case 'tools/call': {
      const result = await callTool(params?.name, params?.arguments ?? {}, ctx)
      return reply(id, result)
    }
    case 'resources/list':
      return reply(id, { resources: [] })
    case 'prompts/list':
      return reply(id, { prompts: [] })
    default:
      if (isRequest) return fail(id, -32601, `Method not found: ${method}`)
  }
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity })
rl.on('line', async (line) => {
  if (!line.trim()) return
  let msg
  try {
    msg = JSON.parse(line)
  } catch {
    return fail(null, -32700, 'Parse error')
  }
  const batch = Array.isArray(msg) ? msg : [msg]
  for (const m of batch) {
    try {
      await handle(m)
    } catch (err) {
      if (m.id !== undefined && m.id !== null) fail(m.id, -32603, err.message)
    }
  }
})
rl.on('close', () => process.exit(0))
