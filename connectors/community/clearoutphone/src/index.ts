import { createConnector } from '@civitas/connector-sdk';
import { clearoutphoneAuth } from './lib/common/auth';
import { findPhoneNumberCarrier } from './lib/actions/find-phone-number-carrier';
import { findPhoneNumberIsMobile } from './lib/actions/find-phone-number-is-mobile';
import { validatePhoneNumber } from './lib/actions/validate-phone-number';
import { ConnectorCategory } from '@civitas/connector-sdk';

export const clearoutphone = createConnector({
  displayName: 'ClearoutPhone',
  auth: clearoutphoneAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/clearoutphone.png',
  authors: ['sanket-a11y'],
  categories: [ConnectorCategory.COMMUNICATION],
  description:
    'ClearoutPhone is a phone number validation and verification service that helps businesses ensure the accuracy and validity of their phone number data.',
  actions: [
    findPhoneNumberCarrier,
    findPhoneNumberIsMobile,
    validatePhoneNumber,
  ],
  triggers: [],
});
