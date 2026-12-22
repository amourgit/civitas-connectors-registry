import { createConnector } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { addContactAction } from './lib/actions/add-contact';
import { addTagToContactAction } from './lib/actions/add-tag-to-contact';
import { createEmailMarketingCampaignAction } from './lib/actions/create-campaign';
import { createEmailListAction } from './lib/actions/create-email-list';
import { createSocialMediaMessageAction } from './lib/actions/create-social-media-message';
import { getContactByEmailAction } from './lib/actions/get-contact-by-email';
import { getEmailListAction } from './lib/actions/get-email-list';
import { removeTagFromContactAction } from './lib/actions/remove-tag-from-contact';
import { unsubscribeContactAction } from './lib/actions/unsubscribe-contact';
import { updateContactAction } from './lib/actions/update-contact';
import { vboutAuth } from './lib/auth';

export const vbout = createConnector({
  displayName: 'VBOUT',
  description: 'Marketing automation platform for agencies',
  auth: vboutAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/vbout.png',
  authors: ["kishanprmr","abuaboud"],
  categories: [ConnectorCategory.MARKETING],
  actions: [
    addContactAction,
    addTagToContactAction,
    createEmailListAction,
    createEmailMarketingCampaignAction,
    createSocialMediaMessageAction,
    getContactByEmailAction,
    getEmailListAction,
    removeTagFromContactAction,
    unsubscribeContactAction,
    updateContactAction,
  ],
  triggers: [],
});
