import { ConnectorAuth, Property } from '@civitas/connector-sdk';

export const stableDiffusionAuth = ConnectorAuth.CustomAuth({
  required: true,
  props: {
    baseUrl: Property.ShortText({
      displayName: 'Stable Diffusion web UI API base URL',
      required: true,
    }),
  },
});
