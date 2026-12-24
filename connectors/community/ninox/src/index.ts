import { createConnector } from '@civitas/connector-sdk';
import { NinoxAuth } from './lib/common/auth';
import { createRecord } from './lib/actions/create-record';
import { updateRecord } from './lib/actions/update-record';
import { deleteRecord } from './lib/actions/delete-record';
import { uploadFile } from './lib/actions/upload-file';
import { downloadFileFromRecord } from './lib/actions/download-file-from-record-';
import { findRecord } from './lib/actions/find-record';
import { listFilesFromRecord } from './lib/actions/list-files-from-record';
import { newRecord } from './lib/triggers/new-record';
import { createCustomApiCallAction } from '@civitas/connector-common';
import { BASE_URL } from './lib/common/client';

export const ninox = createConnector({
  requires: ['files'],
	displayName: 'Ninox',
	auth: NinoxAuth,
	logoUrl: 'asset:logos/ninox.png',
	authors: [],
	actions: [
		createRecord,
		updateRecord,
		deleteRecord,
		uploadFile,
		downloadFileFromRecord,
		findRecord,
		listFilesFromRecord,
		createCustomApiCallAction({
			auth: NinoxAuth,
			baseUrl: () => BASE_URL,
			authMapping: async (auth) => {
				return {
					Authorization: `Bearer ${auth}`,
				};
			},
		}),
	],
	triggers: [newRecord],
});
