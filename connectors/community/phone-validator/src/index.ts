
    import { createConnector } from "@civitas/connector-sdk";
import { ConnectorCategory } from '@civitas/connector-sdk';
import { phoneValidatorAuth } from './lib/common/auth';
import { validatePhone } from './lib/actions';

export const phoneValidator = createConnector({
  displayName: "Phone Validator",
  description: "Validate phone numbers and retrieve line type, carrier, and location information",
  auth: phoneValidatorAuth,
  logoUrl: "asset:logos/phone-validator.png",
  categories: [ConnectorCategory.COMMUNICATION],
  authors: [],
  actions: [validatePhone],
  triggers: [],
});
