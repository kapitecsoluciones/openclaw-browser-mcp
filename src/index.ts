#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from '@modelcontextprotocol/sdk/types.js';

import { navigate, navigateSchema } from './tools/navigate.js';
import { click, clickSchema } from './tools/click.js';
import { fill, fillSchema } from './tools/fill.js';
import { screenshot, screenshotSchema } from './tools/screenshot.js';
import { wait_for_selector, waitForSelectorSchema } from './tools/wait_for_selector.js';
import { run_js, runJsSchema } from './tools/run_js.js';
import { query_dom, queryDomSchema } from './tools/query_dom.js';
import { run_skill, runSkillSchema } from './tools/run_skill.js';
import { list_skills, listSkillsSchema } from './tools/list_skills.js';

const tools: Tool[] = [
  {
    name: 'navigate',
    description: 'Navigate to a URL in a persistent Chromium profile. Cookies/localStorage survive container restarts.',
    inputSchema: { type: 'object', properties: navigateSchema.jsonSchema.properties, required: navigateSchema.jsonSchema.required },
  },
  {
    name: 'click',
    description: 'Click an element by CSS selector.',
    inputSchema: { type: 'object', properties: clickSchema.jsonSchema.properties, required: clickSchema.jsonSchema.required },
  },
  {
    name: 'fill',
    description: 'Fill an input field by CSS selector.',
    inputSchema: { type: 'object', properties: fillSchema.jsonSchema.properties, required: fillSchema.jsonSchema.required },
  },
  {
    name: 'screenshot',
    description: 'Take a screenshot of the current page.',
    inputSchema: {
      type: 'object',
      properties: {
        profile_id: { type: 'string' },
        path: { type: 'string' },
        options: {
          type: 'object',
          properties: { fullPage: { type: 'boolean' } },
          additionalProperties: false,
        },
      },
      required: ['profile_id'],
    },
  },
  {
    name: 'wait_for_selector',
    description: 'Wait for a CSS selector to appear in the DOM.',
    inputSchema: {
      type: 'object',
      properties: {
        profile_id: { type: 'string' },
        selector: { type: 'string' },
        timeout: { type: 'number', description: 'Timeout in ms (default 30000)' },
      },
      required: ['profile_id', 'selector'],
    },
  },
  {
    name: 'run_js',
    description: 'Execute arbitrary JavaScript in the page context.',
    inputSchema: {
      type: 'object',
      properties: {
        profile_id: { type: 'string' },
        code: { type: 'string' },
      },
      required: ['profile_id', 'code'],
    },
  },
  {
    name: 'query_dom',
    description: 'Query DOM element text content or an attribute.',
    inputSchema: {
      type: 'object',
      properties: {
        profile_id: { type: 'string' },
        selector: { type: 'string' },
        attr: { type: 'string', description: 'Optional: get a specific attribute instead of textContent' },
      },
      required: ['profile_id', 'selector'],
    },
  },
  {
    name: 'run_skill',
    description: 'Execute a reusable skill (a TypeScript file in /data/skills/<profile_id>/).',
    inputSchema: {
      type: 'object',
      properties: {
        profile_id: { type: 'string' },
        skill_name: { type: 'string' },
        params: { type: 'object', additionalProperties: true },
      },
      required: ['profile_id', 'skill_name'],
    },
  },
  {
    name: 'list_skills',
    description: 'List available skills for a profile (files in /data/skills/<profile_id>/).',
    inputSchema: {
      type: 'object',
      properties: {
        profile_id: { type: 'string' },
      },
      required: ['profile_id'],
    },
  },
];

const server = new Server(
  { name: 'openclaw-browser-mcp', version: '1.0.0' },
  { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, () => ({ tools }));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    let result: unknown;

    switch (name) {
      case 'navigate':
        result = await navigate(navigateSchema.parse(args));
        break;
      case 'click':
        result = await click(clickSchema.parse(args));
        break;
      case 'fill':
        result = await fill(fillSchema.parse(args));
        break;
      case 'screenshot': {
        const parsed = screenshotSchema.parse(args);
        result = await screenshot(parsed);
        break;
      }
      case 'wait_for_selector': {
        const parsed = waitForSelectorSchema.parse(args);
        result = await wait_for_selector(parsed);
        break;
      }
      case 'run_js':
        result = await run_js(runJsSchema.parse(args));
        break;
      case 'query_dom':
        result = await query_dom(queryDomSchema.parse(args));
        break;
      case 'run_skill':
        result = await run_skill(runSkillSchema.parse(args));
        break;
      case 'list_skills':
        result = await list_skills(listSkillsSchema.parse(args));
        break;
      default:
        return { content: [{ type: 'text', text: `Unknown tool: ${name}` }], isError: true };
    }

    return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
  } catch (err: any) {
    return { content: [{ type: 'text', text: err.message }], isError: true };
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('[openclaw-browser-mcp] started on stdio');
}

main().catch((err) => {
  console.error('[openclaw-browser-mcp] fatal:', err);
  process.exit(1);
});
