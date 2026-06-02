import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { createRouter } from 'hono-fsr'
import { createYoga } from 'graphql-yoga'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { graphqlSchema } from './graphql/schema'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = new Hono()
const yoga = createYoga({
  schema: graphqlSchema,
  graphqlEndpoint: '/graphql',
  graphiql: true,
})

app.all('/graphql', async (c) => {
  return yoga.fetch(c.req.raw, {
    request: c.req.raw,
  })
})

await createRouter(app, {
  root: path.join(__dirname, 'routes'),
  basePath: '/api',
})

const port = Number(process.env.PORT ?? 3000)

serve({ fetch: app.fetch, port }, (info) => {
  console.log(`Server running on http://localhost:${info.port}`)
})
