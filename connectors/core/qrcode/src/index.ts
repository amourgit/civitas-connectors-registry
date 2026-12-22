
    import { createConnector, ConnectorAuth } from "@civitas/connector-sdk";
    import { ConnectorCategory } from '@civitas/connector-sdk';
    import { outputQrcodeAction } from './lib/actions/output-qrcode-action'
    
    export const qrcode = createConnector({
      displayName: 'QR Code',
      description: 'Make QR code images from text or links.',
      auth: ConnectorAuth.None(),
      logoUrl: "https://cdn.activepieces.com/pieces/new-core/qrcode.svg",
      categories: [ConnectorCategory.CORE],
      authors: ['Meng-Yuan Huang'],
      actions: [
        outputQrcodeAction,
      ],
      triggers: [],
    });
    