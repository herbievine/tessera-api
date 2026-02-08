import { Hono } from 'hono'
import { createTransport } from './mcp/server'
import importRoute from './routes/import'
import trendsRoute from './routes/trends'
import { db } from './db'
import * as schema from './db/schema'

const app = new Hono().basePath('/api')

app.get('/', async (c) => {
  const result = await db.select().from(schema.macrofactorDaily);

  return c.json(result)
})

app.route('/import', importRoute)
app.route('/trends', trendsRoute)

Bun.serve({
  port: 3010,
  routes: {
    '/api/*': req => app.fetch(req),
    '/*': req => createTransport().handleRequest(req)
  },
})

console.log(`HTTP Server running on http://localhost:3010/api`);
console.log(`MCP Server running on http://localhost:3010/mcp`);
