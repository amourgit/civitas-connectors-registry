import {
  AuthenticationType,
  HttpMessageBody,
  HttpMethod,
  HttpResponse,
  httpClient,
} from '@civitas/connector-common';
import { tidyCalAuth } from '../auth';
import { AppConnectionValueForAuthProperty } from '@civitas/connector-sdk';

export async function calltidycalapi<T extends HttpMessageBody>(
  method: HttpMethod,
  apiUrl: string,
  accessToken: AppConnectionValueForAuthProperty<typeof tidyCalAuth>,
  body: HttpMessageBody | undefined
): Promise<HttpResponse<T>> {
  return await httpClient.sendRequest<T>({
    method: method,
    url: `${TIDYCAL_API_BASE_URL}/${apiUrl}`,
    authentication: {
      type: AuthenticationType.BEARER_TOKEN,
      token: accessToken.secret_text,
    },
    body: body,
  });
}

export const TIDYCAL_API_BASE_URL = 'https://tidycal.com/api';
