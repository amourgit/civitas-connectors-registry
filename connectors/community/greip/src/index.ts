import { createConnector } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { greipAuth } from './lib/common/auth';
import { asnLookup } from './lib/actions/asn-lookup';
import { binLookup } from './lib/actions/bin-lookup';
import { ipLookup } from './lib/actions/ip-lookup';
import { emailValidation } from './lib/actions/email-validation';
import { profanityDetection } from './lib/actions/profanity-detection';
import { phoneValidation } from './lib/actions/phone-validation';
import { proxyConnectionDetectedTrigger } from './lib/triggers/proxy-connection-detected';
import { fraudulentPaymentDetectedTrigger } from './lib/triggers/fraudulent-payment-detected';
import { profanityTextDetectedTrigger } from './lib/triggers/profanity-text-detected';
import { spamEmailDetectedTrigger } from './lib/triggers/spam-email-detected';
import { spamPhoneDetectedTrigger } from './lib/triggers/spam-phone-detected';

export const greip = createConnector({
  displayName: 'Greip',
  description: 'Detect and prevent fraud in your website or app with Greip\'s Fraud Prevention API. Protect your business from financial losses and gain better insights into your users.',
  auth: greipAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/greip.png',
  categories: [ConnectorCategory.DEVELOPER_TOOLS],
  authors: ["onyedikachi-david"],
  actions: [asnLookup, binLookup, ipLookup, emailValidation, profanityDetection, phoneValidation],
  triggers: [
    proxyConnectionDetectedTrigger,
    fraudulentPaymentDetectedTrigger,
    profanityTextDetectedTrigger,
    spamEmailDetectedTrigger,
    spamPhoneDetectedTrigger,
  ],
});