
    import { createConnector, ConnectorAuth } from "@civitas/connector-sdk";
    import { ConnectorCategory } from '@civitas/connector-sdk';
    import { outputQrcodeAction } from './lib/actions/output-qrcode-action'
    
    export const qrcode = createConnector({
  requires: ['files'],
      displayName: 'QR Code',
      description: 'Make QR code images from text or links.',
      auth: ConnectorAuth.None(),
      logoUrl: "asset:logos/new-core/qrcode.svg",
      categories: [ConnectorCategory.CORE],
      authors: [],
      actions: [
        outputQrcodeAction,
      ],
      triggers: [],
    });
    