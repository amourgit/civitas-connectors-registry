import { ConnectorAuth } from '@civitas/connector-sdk';

export interface BirdAuthValue {
  apiKey: string;
  workspaceId: string;
  channelId: string;
}

export const birdAuth = ConnectorAuth.CustomAuth({
  props: {
    apiKey: ConnectorAuth.SecretText({
      displayName: 'API Key',
      description: 'Bird API Access Key from Settings > Security > Access Keys',
      required: true,
    }),
    workspaceId: ConnectorAuth.SecretText({
      displayName: 'Workspace ID',
      description: 'Bird Workspace ID found in your workspace URL',
      required: true,
    }),
    channelId: ConnectorAuth.SecretText({
      displayName: 'Channel ID',
      description: 'Your SMS channel ID from Bird dashboard',
      required: true,
    }),
  },
  required: true,
}); 