/**
 * Example MCP server using Hono with WebStandardStreamableHTTPServerTransport
 *
 * This example demonstrates using the Web Standard transport directly with Hono,
 * which works on any runtime: Node.js, Cloudflare Workers, Deno, Bun, etc.
 *
 * Run with: pnpm tsx src/honoWebStandardStreamableHttp.ts
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import * as z from 'zod/v4';
import { entities, entityMap } from '../routes/trends';
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { db } from '../db';
import * as schema from '../db/schema';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';

export function createTransport() {
  const server = new McpServer({
    name: 'Tessera',
    version: '1.0.0'
  });

  server.registerTool(
    'data_over_time',
    {
      title: 'Get data over time',
      description: 'Get health data over a specific time period',
      inputSchema: z.object({
        entity: z.enum(entities).describe(`Entity to query. Possible options: ${entities.join(', ')}`),
      })
    },
    async ({ entity }): Promise<CallToolResult> => {
      const data = await db
        .select({
          date: schema.macrofactorDaily.date,
          [entity]: schema.macrofactorDaily[entityMap[entity].key]
        })
        .from(schema.macrofactorDaily)

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              data.map(item => ({
                date: item.date,
                label: entity,
                value: item[entity],
                unit: entityMap[entity].unit,
              }))
            )
          }
        ]
      };
    }
  );

  // Create a stateless transport (no options = no session management)
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined
  });

  server.connect(transport)

  return transport
}
