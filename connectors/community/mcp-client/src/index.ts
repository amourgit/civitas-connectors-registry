import { createConnector, ConnectorCategory } from '@civitas/connector-sdk';
import { callTool } from './lib/actions/call-tool';
import { mcpAuth } from './lib/auth';

export const mcpClient = createConnector({
  displayName: 'MCP Client',
  description: 'Call tools on an external MCP server deterministically, without an LLM.',
  auth: mcpAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/new-core/mcp.svg',
  authors: ['sanket-a11y'],
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE, ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  actions: [callTool],
  triggers: [],
});
