import { Hono } from 'hono'
import { and, eq } from 'drizzle-orm'
import * as schema from '../db/schema'
import { db } from '../db'
import dayjs from 'dayjs'
import type { MeasureResponse } from '../lib/withings/types'
import { measurementsMapping } from '../lib/withings/constants'

const app = new Hono()

app.post('/withings', async (c) => {
  const authorization = c.req.header('Authorization')

  if (!authorization || !authorization.startsWith('Bearer ')) {
    return c.json({ error: 'Unauthorized' }, 401)
  }

  const token = authorization.split(' ')[1]

  if (!token) {
    return c.json({ error: 'Invalid token' }, 401)
  }

  const [user] = await db
    .select({
      id: schema.users.id,
      email: schema.users.email,
      name: schema.users.name,
      apiKeyHash: schema.users.apiKeyHash,
      createdAt: schema.users.createdAt,
    })
    .from(schema.users)
    .where(eq(schema.users.apiKeyHash, token))
    .execute()

  if (!user) {
    return c.json({ error: 'User not found' }, 404)
  }

  const [integration] = await db
    .select()
    .from(schema.integrations)
    .where(and(
      eq(schema.integrations.vendor, 'withings'),
      eq(schema.integrations.userId, user.id)
    ))
    .limit(1)

  if (!integration) {
    return c.json({ error: 'User not connected' }, 400)
  }

  const searchParams2 = new URLSearchParams()

  searchParams2.append('action', 'requesttoken')
  searchParams2.append('grant_type', 'refresh_token')
  searchParams2.append('client_id', Bun.env.WITHINGS_CLIENT_ID!)
  searchParams2.append('client_secret', Bun.env.WITHINGS_CLIENT_SECRET!)
  searchParams2.append('refresh_token', integration.refreshToken)

  const response2 = await fetch(
    `https://wbsapi.withings.net/v2/oauth2?${searchParams2.toString()}`,
  )

  const data2 = await response2.json() as {
    error: string;
    body: null
  } | {
    error: null;
    body: {
      userid: string;
      access_token: string;
      refresh_token: string;
      scope: string;
      expires_in: number;
    }
  }

  await db
    .update(schema.integrations)
    .set({
      accessToken: data2.body!.access_token,
      refreshToken: data2.body!.refresh_token,
      scope: data2.body!.scope,
      expiresAt: new Date(Date.now() + data2.body!.expires_in * 1000),
    })
    .where(and(
      eq(schema.integrations.vendor, 'withings'),
      eq(schema.integrations.userId, user.id)
    ))

  console.log({ data2 })

  // let accessToken = integration.accessToken

  // if (integration.expiresAt < new Date()) {
  //   throw new Error('Integration expired')
  // }

  const searchParams = new URLSearchParams()

  searchParams.append('action', 'getmeas')
  searchParams.append('meastypes', '1,4,5,6,8,9,10,76,88,91,155,170')
  searchParams.append('category', '1')
  searchParams.append('startdate', dayjs().subtract(1, 'week').unix().toString())
  searchParams.append('enddate', dayjs().unix().toString())

  const response = await fetch(
    `https://wbsapi.withings.net/measure?${searchParams.toString()}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${data2.body?.access_token}`
      }
    }
  )

  const data = await response.json() as {
    error: string;
    body: null
  } | MeasureResponse

  console.log(data)

  if (('error' in data && data.error) || !data.body) {
    return c.json({ error: 'Failed to fetch data' }, 500)
  }

  return c.json(data.body.measuregrps.map(group => ({
    date: dayjs.unix(group.date).format('YYYY-MM-DD'),
    measurements: group.measures.map(measure => ({
      id: measure.type,
      label: measurementsMapping[measure.type as keyof typeof measurementsMapping].name,
      value: (measure.value * Math.pow(10, measure.unit)).toFixed(2),
      unit: measurementsMapping[measure.type as keyof typeof measurementsMapping].unit
    }))
  })))
})

export default app
