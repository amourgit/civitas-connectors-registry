import {
  createConnector,
} from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { readFile } from './lib/actions/read-file';
import { amazons3UploadFile } from './lib/actions/upload-file';
import { newFile } from './lib/triggers/new-file';
import { generateSignedUrl } from './lib/actions/generate-signed-url';
import { generateSignedUploadUrl } from './lib/actions/generate-signed-upload-url';
import { moveFile } from './lib/actions/move-file';
import { deleteFile } from './lib/actions/delete-file';
import { listFiles } from './lib/actions/list-files';
import { decryptPgpFile } from './lib/actions/decrypt-pgp-file';
import { amazonS3CombinedAuth } from './lib/auth';
import { amazonS3AiActions } from './lib/actions/ai';

export const amazonS3 = createConnector({
  requires: ['files', 'identity:oidc'],
  displayName: 'Amazon S3',
  description: 'Scalable storage in the cloud',

  logoUrl: 'asset:logos/amazon-s3.png',
  authors: [],
  categories: [ConnectorCategory.DEVELOPER_TOOLS],
  auth: amazonS3CombinedAuth,
  actions: [amazons3UploadFile, readFile, generateSignedUrl, generateSignedUploadUrl, moveFile, deleteFile, listFiles, decryptPgpFile, ...amazonS3AiActions],
  triggers: [newFile],
});
