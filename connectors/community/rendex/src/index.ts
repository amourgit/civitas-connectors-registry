import { createConnector } from '@civitas/connector-sdk';
import { createCustomApiCallAction } from '@civitas/connector-common';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { rendexAuth } from './lib/common/auth';
import { RENDEX_BASE_URL } from './lib/common/common';
import { renderToImage } from './lib/actions/render-to-image';
import { renderScreenshot } from './lib/actions/render-screenshot';
import { createRenderLink } from './lib/actions/create-render-link';
import { extractContent } from './lib/actions/extract-content';
import { createArtifact } from './lib/actions/create-artifact';
import { getAccount } from './lib/actions/get-account';
import { listWatches } from './lib/actions/list-watches';
import { getWatch } from './lib/actions/get-watch';
import { createWatch } from './lib/actions/create-watch';
import { testWatch } from './lib/actions/test-watch';
import { updateWatch } from './lib/actions/update-watch';
import { deleteWatch } from './lib/actions/delete-watch';
import { runWatchNow } from './lib/actions/run-watch-now';
import { listWatchRuns } from './lib/actions/list-watch-runs';
import { newWatchChange } from './lib/triggers/new-watch-change';

export const rendex = createConnector({
  requires: ['kv', 'files', 'public-url'],
  displayName: 'Rendex',
  description:
    'Render HTML, a URL or Markdown to an image or PDF, extract page content, create render links and branded documents, and watch web pages for changes.',
  auth: rendexAuth,
  logoUrl: 'asset:logos/rendex.png',
  categories: [ConnectorCategory.CONTENT_AND_FILES, ConnectorCategory.DEVELOPER_TOOLS],
  authors: [],
  actions: [
    renderToImage,
    renderScreenshot,
    createRenderLink,
    extractContent,
    createArtifact,
    getAccount,
    listWatches,
    getWatch,
    createWatch,
    testWatch,
    updateWatch,
    deleteWatch,
    runWatchNow,
    listWatchRuns,
    createCustomApiCallAction({
      baseUrl: () => RENDEX_BASE_URL,
      auth: rendexAuth,
      authMapping: async (auth) => ({
        Authorization: `Bearer ${auth.secret_text.trim()}`,
      }),
    }),
  ],
  triggers: [newWatchChange],
});

export { rendexAuth };
