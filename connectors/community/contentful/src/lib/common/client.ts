import { CredentialValueForAuthProperty } from '@civitas/connector-sdk';
import { ContentfulAuth } from './auth';
import * as Contentful from 'contentful-management';

export const makeClient = (auth: CredentialValueForAuthProperty<typeof ContentfulAuth>) => {
  return {
    client: Contentful.createClient(
      { accessToken: auth.props.apiKey },
      {
        type: 'plain',
        defaults: { spaceId: auth.props.space, environmentId: auth.props.environment },
      }
    ),
  };
};
