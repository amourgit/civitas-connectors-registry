
import { createCustomApiCallAction } from '@civitas/connector-common';
import { createConnector } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { cloudconvertAuth } from './lib/common/auth';
import { newJob } from './lib/triggers/new-job';
import { jobFinished } from './lib/triggers/job-finished';
import { jobFailed } from './lib/triggers/job-failed';
import { convertFile } from './lib/actions/convert-file';
import { captureWebsite } from './lib/actions/capture-website';
import { mergePdf } from './lib/actions/merge-pdf';
import { downloadFile } from './lib/actions/download-file';
import { archiveFile } from './lib/actions/archive-file';
import { optimizeFile } from './lib/actions/optimize-file';

export const cloudconvert = createConnector({
  requires: ['files', 'public-url'],
    displayName: 'CloudConvert',
    description: 'File conversion and processing platform supporting 200+ formats',
    logoUrl: 'asset:logos/cloudconvert.png',
    categories: [ConnectorCategory.DEVELOPER_TOOLS, ConnectorCategory.CONTENT_AND_FILES],
    authors: [],
    auth: cloudconvertAuth,
    actions: [
        convertFile,
        captureWebsite,
        mergePdf,
        downloadFile,
        archiveFile,
        optimizeFile,
        createCustomApiCallAction({
            baseUrl: () => 'https://api.cloudconvert.com/v2',
            auth: cloudconvertAuth,
            authMapping: async (auth) => ({
                Authorization: `Bearer ${auth.access_token}`,
            }),
        }),
    ],
    triggers: [newJob, jobFinished, jobFailed],
});
    