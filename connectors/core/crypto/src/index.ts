import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { generatePassword } from './lib/actions/generate-password';
import { hashText } from './lib/actions/hash-text';
import { hmacSignature } from './lib/actions/hmac-signature';
import { rsaSignature } from './lib/actions/rsa-signature';
import { base64Decode } from './lib/actions/base64-decode';
import { base64Encode } from './lib/actions/base64-encode';
import { openpgpEncrypt } from './lib/actions/openpgp-encrypt';

export const Crypto = createConnector({
  requires: ['files'],
  displayName: 'Crypto',
  description: 'Hash, sign and encode text, encrypt files and generate passwords',
  auth: ConnectorAuth.None(),
  logoUrl: 'asset:logos/new-core/crypto.svg',
  categories: [ConnectorCategory.CORE],
  authors: [],
  actions: [hashText, hmacSignature, rsaSignature, generatePassword, base64Decode, base64Encode, openpgpEncrypt],
  triggers: [],
});
