import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { sendSmsAction } from './action/sms-send';
import { sendRcsAction } from './action/rcs-send';
import { sendVoiceCallAction } from './action/send-voice-call';
import { lookup } from './action/lookup';
import { smsInbound } from './trigger/sms-inbound';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { sevenAuth } from './lib/auth';

export const seven = createConnector({
  requires: ['kv', 'public-url'],
  displayName: 'seven',
  description: 'Business Messaging Gateway',
  auth: sevenAuth,
  logoUrl: 'asset:logos/seven.jpg',
  categories: [ConnectorCategory.MARKETING],
  authors: [],
  actions: [sendSmsAction, sendVoiceCallAction, lookup, sendRcsAction],
  triggers: [smsInbound],
});
