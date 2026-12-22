import { ConnectorAuth, createConnector } from '@civitas/connector-sdk';
import { getPlayerProfile } from './lib/actions/get-player-profile';
import { getPlayerStats } from './lib/actions/get-player-stats';
import { getDailyPuzzle } from './lib/actions/get-daily-puzzle';

export const chesscom = createConnector({
  displayName: 'Chess.com',
  description: 'Access Chess.com player data',
  auth: ConnectorAuth.None(),
  logoUrl: 'https://cdn.activepieces.com/pieces/chess-com.png',
  categories: [],
  authors: ['FionnHughes'],
  actions: [getPlayerProfile, getPlayerStats, getDailyPuzzle],
  triggers: [],
});
