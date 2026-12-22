import { ConnectorAuth } from '@civitas/connector-sdk';

export const googleTasksAuth = ConnectorAuth.OAuth2({
  description: '',

  authUrl: 'https://accounts.google.com/o/oauth2/auth',
  tokenUrl: 'https://oauth2.googleapis.com/token',
  required: true,
  scope: ['https://www.googleapis.com/auth/tasks', 'email'],
});
