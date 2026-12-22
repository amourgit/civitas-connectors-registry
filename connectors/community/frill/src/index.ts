import { createConnector } from '@civitas/connector-sdk';
import { createCustomApiCallAction } from '@civitas/connector-common';
import { ConnectorCategory } from '@civitas/connector-sdk';

import { frillAuth } from './lib/auth';
import { createIdea } from './lib/actions/create-idea';
import { updateIdea } from './lib/actions/update-idea';
import { createComment } from './lib/actions/create-comment';
import { createAnnouncement } from './lib/actions/create-announcement';
import { createFollower } from './lib/actions/create-follower';
import { updateFollower } from './lib/actions/update-follower';
import { getIdeas } from './lib/actions/get-ideas';
import { getComments } from './lib/actions/get-comments';
import { newIdeaTrigger } from './lib/triggers/new-idea';
import { newCommentTrigger } from './lib/triggers/new-comment';

export const frill = createConnector({
  displayName: 'Frill',
  description: 'Collect feedback, manage ideas, and publish announcements with Frill.',
  logoUrl: 'https://cdn.activepieces.com/pieces/frill.png',
  categories: [ConnectorCategory.CUSTOMER_SUPPORT],
  auth: frillAuth,
  authors: ['simonmann2', 'onyedikachi-david'],
  actions: [
    createIdea,
    updateIdea,
    createComment,
    createAnnouncement,
    createFollower,
    updateFollower,
    getIdeas,
    getComments,
    createCustomApiCallAction({
      baseUrl: () => 'https://api.frill.co/v1',
      auth: frillAuth,
      authMapping: async (auth) => ({
        Authorization: `Bearer ${auth.secret_text}`,
      }),
    }),
  ],
  triggers: [newIdeaTrigger, newCommentTrigger],
});

export { frillAuth };
