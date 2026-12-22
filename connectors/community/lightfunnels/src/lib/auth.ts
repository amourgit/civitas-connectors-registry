import { ConnectorAuth } from '@civitas/connector-sdk';
import { OAuth2GrantType } from '@civitas/connector-sdk';

export const lightfunnelsAuth = ConnectorAuth.OAuth2({
  grantType: OAuth2GrantType.AUTHORIZATION_CODE,
  authUrl: 'https://app.lightfunnels.com/admin/oauth',
  tokenUrl: 'https://services.lightfunnels.com/oauth/access',
  required: true,
  scope: ['products,orders,customers,funnels'],
});
