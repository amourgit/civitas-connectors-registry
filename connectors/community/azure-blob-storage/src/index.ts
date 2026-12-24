import {
  createConnector,
  ConnectorAuth,
  Property,
} from '@civitas/connector-sdk';
import { listContainers } from './lib/actions/list-containers';
import { listBlobs } from './lib/actions/list-blobs';
import { createBlob } from './lib/actions/create-blob';
import { readBlob } from './lib/actions/read-blob';
import { deleteBlob } from './lib/actions/delete-blob';
import { addTagsToBlob } from './lib/actions/add-tags-to-blob';
import { findBlobs } from './lib/actions/find-blobs';
import { createContainer } from './lib/actions/create-container';
import { deleteContainer } from './lib/actions/delete-container';
import { BlobServiceClient } from '@azure/storage-blob';
import { azureBlobStorageAuth } from './lib/auth';

export const azureBlobStorage = createConnector({
  requires: ['files'],
  displayName: 'Azure Blob Storage',
  auth: azureBlobStorageAuth,
  logoUrl: 'asset:logos/azure-blob-storage.png',
  authors: [],
  actions: [
    // Container actions
    listContainers,
    createContainer,
    deleteContainer,

    // Blob actions
    listBlobs,
    createBlob,
    readBlob,
    deleteBlob,
    addTagsToBlob,
    findBlobs,
  ],
  triggers: [],
});
