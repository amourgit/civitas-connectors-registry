import { ConnectorAuth, Property } from '@civitas/connector-sdk';

export const mysqlAuth = ConnectorAuth.CustomAuth({
  props: {
    host: Property.ShortText({
      displayName: 'Host',
      required: true,
      description: "The server's hostname or IP address.",
      placeholder: 'db.example.com',
    }),
    port: Property.Number({
      displayName: 'Port',
      defaultValue: 3306,
      description: 'The port the server listens on, usually 3306.',
      required: true,
    }),
    user: Property.ShortText({
      displayName: 'Username',
      required: true,
      description: 'The database user to sign in as.',
    }),
    password: ConnectorAuth.SecretText({
      displayName: 'Password',
      description: 'The password for that user.',
      required: true,
    }),
    database: Property.ShortText({
      displayName: 'Database',
      description: 'The database to use. Only Run Query works without one.',
      required: false,
    }),
  },
  required: true,
});
