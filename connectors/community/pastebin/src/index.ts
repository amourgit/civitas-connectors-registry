import { createConnector } from '@civitas/connector-sdk';
import { pastebinAiActions } from './lib/actions/ai';
import { createPasteAction } from './lib/actions/create-paste';
import { getPasteContentAction } from './lib/actions/get-paste-content';
import { pastebinAuth } from './lib/auth';

export const pastebin = createConnector({
  displayName: 'Pastebin',
  description: 'Simple and secure text sharing',

  logoUrl: 'https://cdn.activepieces.com/pieces/pastebin.png',
  authors: ["JanHolger","kishanprmr","khaledmashaly","abuaboud"],
  categories: [],
  auth: pastebinAuth,
  actions: [createPasteAction, getPasteContentAction, ...pastebinAiActions],
  triggers: [],
});
