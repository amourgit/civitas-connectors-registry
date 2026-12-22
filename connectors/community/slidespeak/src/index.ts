import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import {
  HttpMethod,
  createCustomApiCallAction,
  httpClient,
} from '@civitas/connector-common';
import { BASE_URL } from './lib/common/constants';
import { uploadDocumentAction } from './lib/actions/upload-document';
import { createPresentationAction } from './lib/actions/create-presentation';
import { editPresentationAction } from './lib/actions/edit-presentation';
import { getTaskStatusAction } from './lib/actions/get-task-status';
import { newPresentationTrigger } from './lib/triggers/new-presentation';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { slidespeakAuth } from './lib/auth';

export const slidespeak = createConnector({
  displayName: 'SlideSpeak',
  auth: slidespeakAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/slidespeak.png',
  authors: ['rimjhimyadav'],
  categories:[ConnectorCategory.CONTENT_AND_FILES,ConnectorCategory.PRODUCTIVITY],
  actions: [
    createPresentationAction,
    editPresentationAction,
    getTaskStatusAction,
    uploadDocumentAction,
    createCustomApiCallAction({
      auth:slidespeakAuth,
      baseUrl:()=>BASE_URL,
      authMapping:async (auth)=>{
         return{
           'X-API-key':auth.secret_text,
        }
      }
    })
  ],
  triggers: [newPresentationTrigger],
});
