import { CredentialType, CredentialValue, TriggerPayload, TriggerStrategy } from '@civitas/connector-types';
import type { Readable } from 'node:stream';

import {
  BasicAuthProperty,
  CustomAuthProperty,
  InputPropertyMap,
  OIDCProperty,
  OAuth2Property,
  SecretTextProperty,
  StaticPropsValue,
} from '../property';
import { ConnectorAuthProperty } from '../property/authentication';
import type { LogPort } from '../ports';

/** Ce que l'hôte met à disposition du connecteur (voir docs/spec/ports.md). */
export type ServerContext = {
  /** URL publique du registre (webhooks, redirections). */
  publicUrl: string;
  /** Présent seulement si l'hôte fournit le port `identity` : jeton d'identité fédéré (OIDC). */
  mintOidcToken?: (params: { audience: string }) => Promise<string>;
};

export class HostContextError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'HostContextError';
  }
}

export function isHostContextError(error: unknown): error is HostContextError {
  return error instanceof Error && error.name === 'HostContextError';
}

export type BaseContext<
  ConnectorAuth extends ConnectorAuthProperty | ConnectorAuthProperty[] | undefined,
  Props extends InputPropertyMap
> = {
  auth: CredentialValueForAuthProperty<ConnectorAuth>;
  propsValue: StaticPropsValue<Props>;
  /** Port `kv`. */
  store: Store;
  server: ServerContext;
  /** Identifiant de corrélation de la requête. */
  requestId: string;
  log: LogPort;
};

type ExtractCustomAuthProps<T> = T extends CustomAuthProperty<infer Props> ? Props : never;

type ExtractOIDCProps<T> = T extends OIDCProperty<infer Props> ? Props : never;

type ExtractOAuth2Props<T> = T extends OAuth2Property<infer Props> ? Props : never;

export type CredentialValueForAuthProperty<T extends ConnectorAuthProperty | ConnectorAuthProperty[] | undefined> =
  T extends ConnectorAuthProperty[] ? CredentialValueForSingleAuthProperty<T[number]> :
  T extends ConnectorAuthProperty ? CredentialValueForSingleAuthProperty<T> :
  T extends undefined ? undefined : never;

type CredentialValueForSingleAuthProperty<T extends ConnectorAuthProperty | undefined> =
  T extends SecretTextProperty<boolean> ? CredentialValue<CredentialType.SECRET_TEXT> :
  T extends BasicAuthProperty ? CredentialValue<CredentialType.BASIC_AUTH> :
  T extends CustomAuthProperty<any> ? CredentialValue<CredentialType.CUSTOM_AUTH, StaticPropsValue<ExtractCustomAuthProps<T>>> :
  T extends OIDCProperty<any> ? CredentialValue<CredentialType.OIDC, StaticPropsValue<ExtractOIDCProps<T>>> :
  T extends OAuth2Property<any> ? CredentialValue<CredentialType.OAUTH2, StaticPropsValue<ExtractOAuth2Props<T>>> :
  T extends undefined ? undefined : never;

type AppWebhookTriggerHookContext<
  ConnectorAuth extends ConnectorAuthProperty | ConnectorAuthProperty[] | undefined,
  TriggerProps extends InputPropertyMap
> = BaseContext<ConnectorAuth, TriggerProps> & {
  webhookUrl: string;
  /** Identifiant stable de l'abonnement (fourni par l'appelant). */
  subscriptionId: string;
  payload: TriggerPayload;
  app: {
    createListeners({
      events,
      identifierValue,
    }: {
      events: string[];
      identifierValue: string;
    }): void;
  };
};

type PollingTriggerHookContext<
  ConnectorAuth extends ConnectorAuthProperty | ConnectorAuthProperty[] | undefined,
  TriggerProps extends InputPropertyMap
> = BaseContext<ConnectorAuth, TriggerProps> & {
  subscriptionId: string;
  /** Vrai si l'abonnement est réactivé alors qu'un état précédent existe dans le kv. */
  isResubscribe?: boolean;
  /** Suggestion de planification renvoyée à l'appelant, qui orchestre la fréquence. */
  setSchedule(schedule: SetScheduleRequest): void;
};

type WebhookTriggerHookContext<
  ConnectorAuth extends ConnectorAuthProperty | ConnectorAuthProperty[] | undefined,
  TriggerProps extends InputPropertyMap,
> = BaseContext<ConnectorAuth, TriggerProps> & {
  webhookUrl: string;
  subscriptionId: string;
  isResubscribe?: boolean;
  payload: TriggerPayload;
};

export type TriggerHookContext<
  ConnectorAuth extends ConnectorAuthProperty | ConnectorAuthProperty[] | undefined,
  TriggerProps extends InputPropertyMap,
  S extends TriggerStrategy,
> = S extends TriggerStrategy.APP_WEBHOOK
  ? AppWebhookTriggerHookContext<ConnectorAuth, TriggerProps>
  : S extends TriggerStrategy.POLLING
  ? PollingTriggerHookContext<ConnectorAuth, TriggerProps>
  : S extends TriggerStrategy.WEBHOOK
  ? WebhookTriggerHookContext<ConnectorAuth, TriggerProps>
  : never;

export type TestOrRunHookContext<
  ConnectorAuth extends ConnectorAuthProperty | ConnectorAuthProperty[] | undefined,
  TriggerProps extends InputPropertyMap,
  S extends TriggerStrategy
> = TriggerHookContext<ConnectorAuth, TriggerProps, S> & {
  files: FilesService;
};

export type PropertyContext = {
  server: ServerContext;
  searchValue?: string;
};

export type ActionContext<
  ConnectorAuth extends ConnectorAuthProperty | ConnectorAuthProperty[] | undefined = undefined,
  ActionProps extends InputPropertyMap = InputPropertyMap
> = BaseContext<ConnectorAuth, ActionProps> & {
  /** Port `files`. */
  files: FilesService;
  /** Clé d'idempotence fournie par l'appelant, le cas échéant. */
  idempotencyKey?: string;
};

export interface FilesService {
  write({
    fileName,
    data,
  }: {
    fileName: string;
    data: Buffer | Readable;
  }): Promise<string>;
  upload({
    fileName,
    data,
  }: {
    fileName: string;
    data: Buffer | Readable;
  }): Promise<UploadedFile>;
}

export type UploadedFile = {
  id: string;
  url: string;
};

export interface Store {
  put<T>(key: string, value: T, scope?: StoreScope): Promise<T>;
  get<T>(key: string, scope?: StoreScope): Promise<T | null>;
  delete(key: string, scope?: StoreScope): Promise<void>;
}

export enum StoreScope {
  /** Partagé entre tous les abonnements d'un même registre. */
  SHARED = 'SHARED',
  /** Propre à l'abonnement (trigger) courant. */
  SUBSCRIPTION = 'SUBSCRIPTION',
}

export type SetScheduleRequest =
  | { cronExpression: string; timezone?: string }
  | { intervalMs: number };
