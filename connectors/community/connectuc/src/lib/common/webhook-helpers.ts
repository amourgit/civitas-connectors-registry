import { httpClient, HttpMethod, AuthenticationType } from '@civitas/connector-common';
import { BaseContext, InputPropertyMap, ConnectorAuthProperty } from '@civitas/connector-sdk';
import { isNil } from '@civitas/connector-sdk';

export const CONNECTUC_BASE_URL = 'https://api.connectuc.io/activepieces';
export const CONNECTUC_WEBHOOK_TRIGGER_KEY = 'connectuc_webhook';

interface WebhookResponse {
    id: string;
}

interface RegisterWebhookParams<
    ConnectorAuth extends ConnectorAuthProperty | ConnectorAuthProperty[] | undefined,
    Props extends InputPropertyMap
> {
    auth: {
        access_token: string;
    };
    webhookUrl: string;
    event?: string;
    events?: string[];
    context: BaseContext<ConnectorAuth, Props> & { subscriptionId: string };
}

interface UnregisterWebhookParams<
    ConnectorAuth extends ConnectorAuthProperty | ConnectorAuthProperty[] | undefined,
    Props extends InputPropertyMap
> {
    auth: {
        access_token: string;
    };
    webhookUrl: string;
    context: BaseContext<ConnectorAuth, Props> & { subscriptionId: string };
}

export async function registerConnectUCWebhook<
    ConnectorAuth extends ConnectorAuthProperty | ConnectorAuthProperty[] | undefined,
    Props extends InputPropertyMap
>(params: RegisterWebhookParams<ConnectorAuth, Props>): Promise<WebhookResponse> {
    const { auth, webhookUrl, event, events, context } = params;

    try {
        const webhookBody: Record<string, unknown> = {
            url: webhookUrl,
            subscriptionId: context.subscriptionId,
            data: context.propsValue,
        };

        if (event) {
            webhookBody['event'] = event;
        }
        if (events) {
            webhookBody['events'] = events;
        }

        const response = await httpClient.sendRequest<WebhookResponse>({
            method: HttpMethod.POST,
            url: `${CONNECTUC_BASE_URL}/webhook`,
            authentication: {
                type: AuthenticationType.BEARER_TOKEN,
                token: auth.access_token,
            },
            body: webhookBody,
        });

        await context.store.put(CONNECTUC_WEBHOOK_TRIGGER_KEY, {
            webhookId: response.body.id,
        });

        return response.body;
    } catch (error) {
        throw error;
    }
}

export async function unregisterConnectUCWebhook<
    ConnectorAuth extends ConnectorAuthProperty | ConnectorAuthProperty[] | undefined,
    Props extends InputPropertyMap
>(params: UnregisterWebhookParams<ConnectorAuth, Props>): Promise<void> {
    const { auth, webhookUrl, context } = params;
    const webhookData = await context.store.get<{ webhookId: string }>(CONNECTUC_WEBHOOK_TRIGGER_KEY);

    if (!isNil(webhookData) && !isNil(webhookData.webhookId)) {
        try {
            await httpClient.sendRequest({
                method: HttpMethod.DELETE,
                url: `${CONNECTUC_BASE_URL}/webhook`,
                authentication: {
                    type: AuthenticationType.BEARER_TOKEN,
                    token: auth.access_token,
                },
                body: {
                    url: webhookUrl,
                    webhookId: webhookData.webhookId,
                },
            });
        } catch {
            // webhook may already be deleted
        }
    }
}
