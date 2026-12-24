import { createConnector, ConnectorCategory } from '@civitas/connector-sdk';
import { callTool } from './lib/actions/call-tool';
import { mcpAuth } from './lib/auth';

export const mcpClient = createConnector({
  displayName: 'MCP Client',
  description: 'Call tools on an external MCP server deterministically, without an LLM.',
  auth: mcpAuth,
  logoUrl: 'asset:logos/new-core/mcp.svg',
  authors: [],
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE, ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  actions: [callTool],
  triggers: [],
});
