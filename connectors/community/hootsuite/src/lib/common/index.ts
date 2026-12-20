import {
  httpClient,
  HttpMethod,
  HttpMessageBody,
  HttpResponse,
  AuthenticationType,
} from '@civitas/connector-common';
import { OAuth2PropertyValue } from '@civitas/connector-sdk';

const BASE_URL = 'https://platform.hootsuite.com/v1';

export async function hootsuiteApiCall<T extends HttpMessageBody>({
  auth,
  method,
  path,
  body,
  queryParams,
  timeout,
}: {
  auth: OAuth2PropertyValue;
  method: HttpMethod;
  path: string;
  body?: unknown;
  queryParams?: Record<string, string>;
  timeout?: number;
}): Promise<HttpResponse<T>> {
  return httpClient.sendRequest<T>({
    method,
    url: `${BASE_URL}${path}`,
    authentication: {
      type: AuthenticationType.BEARER_TOKEN,
      token: auth.access_token,
    },
    body,
    queryParams,
    timeout,
  });
}
