import { createConnector } from '@civitas/connector-sdk';
import * as actions from './lib/actions';
import { assemblyaiAuth } from './lib/auth';
import { ConnectorCategory } from '@civitas/connector-sdk';

export const assemblyai = createConnector({
  displayName: 'AssemblyAI',
  auth: assemblyaiAuth,
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  description:
    "Transcribe and extract data from audio using AssemblyAI's Speech AI.",
  logoUrl: 'https://cdn.activepieces.com/pieces/assemblyai.png',
  authors: ['AssemblyAI'],
  actions: [
    actions.uploadFile,
    actions.transcribe,
    actions.getTranscript,
    actions.getSentences,
    actions.getParagraphs,
    actions.getSubtitles,
    actions.getRedactedAudio,
    actions.wordSearch,
    actions.listTranscripts,
    actions.deleteTranscript,
    actions.lemurTask,
    actions.getLemurResponse,
    actions.purgeLemurRequestData,
    actions.customApiCall,
  ],
  triggers: [],
});
