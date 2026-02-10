import { Hono } from 'hono'
import { and, eq } from 'drizzle-orm'
import { db } from '../db'
import * as schema from '../db/schema'

const app = new Hono()

app.get('/', async (c) => {
  const token = c.get('jwtPayload')

  const integrations = await db.query.integrations.findMany({
    where: {
      userId: token.sub
    },
  })

  return c.json(integrations)
})

app.delete('/:id', async (c) => {
  const token = c.get('jwtPayload')

  const [deleted] = await db
    .delete(schema.integrations)
    .where(and(
      eq(schema.integrations.id, c.req.param('id')),
      eq(schema.integrations.userId, token.sub)
    ))
    .returning()

  if (!deleted) {
    return c.json({
      success: false,
    }, 404)
  }

  return c.json({
    success: true,
    deleted
  })
})

export default app
