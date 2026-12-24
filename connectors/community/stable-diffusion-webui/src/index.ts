import {
  createConnector,
  ConnectorAuth,
  Property,
} from '@civitas/connector-sdk';
import { textToImage } from './lib/actions/text-to-image';
import { stableDiffusionAuth } from './lib/auth';

export type StableDiffusionAuthType = {
  baseUrl: string;
};

export const stableDiffusion = createConnector({
  requires: ['files'],
  displayName: 'Stable Dffusion web UI',
  description: 'A web interface for Stable Diffusion',
  auth: stableDiffusionAuth,
  logoUrl: 'asset:logos/stable-diffusion-webui.png',
  authors: [],
  actions: [textToImage],
  triggers: [],
});
