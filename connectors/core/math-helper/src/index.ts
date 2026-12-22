import { createConnector, ConnectorAuth, ConnectorCategory } from '@civitas/connector-sdk';
import { addition } from './lib/actions/addition';
import { division } from './lib/actions/division';
import { generateRandom } from './lib/actions/generateRandom';
import { modulo } from './lib/actions/modulo';
import { multiplication } from './lib/actions/multiplication';
import { subtraction } from './lib/actions/subtraction';

export const math = createConnector({
  displayName: 'Math Helper',
  description: 'Add, subtract, multiply, divide, or pick a random number.',
  auth: ConnectorAuth.None(),
  logoUrl: 'https://cdn.activepieces.com/pieces/new-core/math-helper.svg',
  categories: [ConnectorCategory.CORE],
  authors: ["kishanprmr","MoShizzle","abuaboud"],
  actions: [
    addition,
    subtraction,
    multiplication,
    division,
    modulo,
    generateRandom,
  ],
  triggers: [],
});
