 import {
      ConnectorAuth,
      Property,
      createConnector,
    } from '@civitas/connector-sdk';
    import { ConnectorCategory } from '@civitas/connector-sdk';
    import { createUser } from './lib/actions/createUser';

    export const aminosAuth = ConnectorAuth.CustomAuth({
      description: 'Enter Aminos One authentication details',
      props: {
          base_url: Property.ShortText({
              displayName: 'Base URL',
              description: 'Enter the base URL',
              required: true,
          }),
          access_token: ConnectorAuth.SecretText({
              displayName: 'API key',
              description: 'Enter the API key from your Aminos One panel',
              required: true
          })
      },
      // Optional Validation
      validate: async ({auth}) => {
          if(auth){
              return {
                  valid: true,
              }
          }
          return {
              valid: false,
              error: 'Invalid Api Key'
          }
      },
      required: true
  });

    export const aminos = createConnector({
      displayName: "Aminos",
      auth: aminosAuth,
      categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
      logoUrl: "https://cdn.activepieces.com/pieces/aminos.png",
      authors: ["buttonsbond"],
      actions: [createUser],
      triggers: [],
    });
    
