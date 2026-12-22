export * from './lib';

// Symboles de base re-exportés pour que les connecteurs ne dépendent que du SDK et du kit.
export {
  isNil,
  isEmpty,
  isString,
  isNotUndefined,
  assertNotNullOrUndefined,
  apId,
  chunk,
  unique,
  pickBy,
  spreadIfDefined,
  kebabCase,
  camelCase,
  startCase,
  tryCatch,
  sanitizeHttpHeaders,
} from '@civitas/connector-utils';
export type { SeekPage } from '@civitas/connector-utils';

export {
  ConnectorCategory,
  CredentialType,
  MarkdownVariant,
  OAuth2GrantType,
  WebhookHandshakeStrategy,
} from '@civitas/connector-types';
export type {
  BasicAuthCredentialValue,
  CustomAuthCredentialValue,
} from '@civitas/connector-types';
