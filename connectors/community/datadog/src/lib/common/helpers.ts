import { CredentialValueForAuthProperty } from '@civitas/connector-sdk';
import { client } from '@datadog/datadog-api-client';
import { datadogAuth } from './auth';

export const getDatadogConfiguration = (
  auth: CredentialValueForAuthProperty<typeof datadogAuth>
) => {
  const configuration = client.createConfiguration({
    authMethods: {
      apiKeyAuth: auth.props.apiKey,
      ...(auth.props.appKey ? { appKeyAuth: auth.props.appKey } : {}),
    },
  });
  configuration.setServerVariables({
    site: auth.props.site,
  });
  return configuration;
};

export const constructDatadogBaseUrl = (
  auth: CredentialValueForAuthProperty<typeof datadogAuth>,
  subdomain = 'api',
  version = 'v2'
) => {
  return `https://${subdomain}.${auth.props.site}/api/${version}`;
};

export const constructDatadogBaseHeaders = (
  auth: CredentialValueForAuthProperty<typeof datadogAuth>
) => {
  return {
    Accept: 'application/json',
    'DD-API-KEY': auth.props.apiKey,
    ...(auth.props.appKey ? { 'DD-APPLICATION-KEY': auth.props.appKey } : {}),
  };
};
