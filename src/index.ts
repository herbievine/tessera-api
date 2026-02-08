import { Hono } from 'hono'
import { createTransport } from './mcp/server'
import importRoute from './routes/import'
import trendsRoute from './routes/trends'
import { db } from './db'
import * as schema from './db/schema'
import { bearerAuth } from 'hono/bearer-auth'

if (!Bun.env.API_KEY) {
  throw new Error('API_KEY environment variable is not set')
}

const app = new Hono().basePath('/api')

app.use('*', bearerAuth({ token: Bun.env.API_KEY }))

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
    '/*': req => {
      const auth = req.headers.get("Authorization")

      if (!auth) {
        return new Response('Unauthorized', { status: 401 })
      }

      const token = auth.startsWith('Bearer') && auth.split(' ')[1] || null

      if (token !== Bun.env.API_KEY) {
        return new Response('Invalid API key', { status: 403 })
      }

      return createTransport().handleRequest(req)
    }
  },
})

console.log(`HTTP Server running on http://localhost:3010/api`);
console.log(`MCP Server running on http://localhost:3010/mcp`);
