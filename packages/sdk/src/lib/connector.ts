import type { Capability } from './ports';
import { Trigger } from './trigger/trigger';
import { Action } from './action/action';
import {
  EventPayload,
  ParseEventResponse,
  ConnectorCategory,
} from '@civitas/connector-types';
import { ConnectorBase, ConnectorMetadata} from './connector-metadata';
import { ConnectorAuthProperty } from './property/authentication';
import { ServerContext } from './context';



export class Connector<ConnectorAuth extends ConnectorAuthProperty | ConnectorAuthProperty[] | undefined = ConnectorAuthProperty>
  implements Omit<ConnectorBase, 'version' | 'name'>
{
  private readonly _actions: Record<string, Action> = {};
  private readonly _triggers: Record<string, Trigger> = {};
  constructor(
    public readonly displayName: string,
    public readonly logoUrl: string,
    public readonly authors: string[],
    public readonly events: ConnectorEventProcessors | undefined,
    actions: Action[],
    triggers: Trigger[],
    public readonly categories: ConnectorCategory[],
    public readonly auth?: ConnectorAuth,
    public readonly description = '',
    public readonly deprecated?: boolean,
    public readonly requires?: Capability[],
  ) {
    actions.forEach((action) => (this._actions[action.name] = action));
    triggers.forEach((trigger) => (this._triggers[trigger.name] = trigger));
  }


  metadata(): BackwardCompatibleConnectorMetadata {
    return {
      displayName: this.displayName,
      logoUrl: this.logoUrl,
      actions: this._actions,
      triggers: this._triggers,
      categories: this.categories,
      description: this.description,
      authors: this.authors,
      auth: withConnectionIdentifierFlag(this.auth),
      deprecated: this.deprecated,
      requires: this.requires,
    };
  }

  getAction(actionName: string): Action | undefined {
    return this._actions[actionName];
  }

  getTrigger(triggerName: string): Trigger | undefined {
    return this._triggers[triggerName];
  }

  actions() {
    return this._actions;
  }

  triggers() {
    return this._triggers;
  }
}

export const createConnector = <ConnectorAuth extends ConnectorAuthProperty | ConnectorAuthProperty[] | undefined>(
  params: CreateConnectorParams<ConnectorAuth>
) => {
  if(params.auth && Array.isArray(params.auth)) { 
    const isUnique = params.auth.every((auth, index, self) =>
      index === self.findIndex((t) => t.type === auth.type)
    );
    if(!isUnique) {
     throw new Error('Auth properties must be unique by type');
    }
  }
  return new Connector<ConnectorAuth>(
    params.displayName,
    params.logoUrl,
    params.authors ?? [],
    params.events,
    params.actions,
    params.triggers,
    params.categories ?? [],
    params.auth,
    params.description,
    params.deprecated,
    params.requires,
  );
};

type CreateConnectorParams<
  ConnectorAuth extends ConnectorAuthProperty | ConnectorAuthProperty[] | undefined = undefined
> = {
  displayName: string;
  logoUrl: string;
  authors: string[];
  description?: string;
  auth: ConnectorAuth | undefined;
  events?: ConnectorEventProcessors;
  actions: Action[];
  triggers: Trigger[];
  categories?: ConnectorCategory[];
  deprecated?: boolean;
  /** Capacités d'hôte nécessaires (voir ports.ts). */
  requires?: Capability[];
};

type ConnectorEventProcessors = {
  parseAndReply: (ctx: { payload: EventPayload, server: ServerContext }) => ParseEventResponse;
  verify: (ctx: {
    webhookSecret: string | Record<string, string>;
    payload: EventPayload;
    appWebhookUrl: string;
  }) => boolean;
};

type BackwardCompatibleConnectorMetadata = Omit<ConnectorMetadata, 'name' | 'version' | 'authors' | 'i18n' > & {
  authors?: ConnectorMetadata['authors']
  i18n?: ConnectorMetadata['i18n']
}

function withConnectionIdentifierFlag(
  auth: ConnectorAuthProperty | ConnectorAuthProperty[] | undefined,
): ConnectorAuthProperty | ConnectorAuthProperty[] | undefined {
  if (auth === undefined) {
    return undefined;
  }
  return Array.isArray(auth) ? auth.map(flagConnectionIdentifier) : flagConnectionIdentifier(auth);
}

function flagConnectionIdentifier(auth: ConnectorAuthProperty): ConnectorAuthProperty {
  return { ...auth, hasConnectionIdentifier: auth.getConnectionIdentifier !== undefined };
}
