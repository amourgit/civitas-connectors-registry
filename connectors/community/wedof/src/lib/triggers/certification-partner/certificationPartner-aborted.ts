import { wedofAuth } from '../../auth';
import { createTrigger, TriggerStrategy } from '@civitas/connector-sdk';
import { wedofCommon } from '../../common/wedof';

export const certificationPartnerAborted = createTrigger({
  auth: wedofAuth,
  name: 'certificationPartnerAborted',
  classification: 'READ',
  displayName: 'Demande de partenariat abandonnée',
  description: 'Se déclenche quand une demande de partenariat est abandonnée.',
  usageHints: {
    description:
      "Fires when a certification partnership request (demande de partenariat) is abandoned in Wedof, meaning the application was withdrawn or dropped before being accepted. The payload describes the partnership webhook event and links to the organisation involved.",
  },
  props: {},
  sampleData: {
    id: 0,
    url: 'string',
    secret: 'string',
    type: 'string',
    events: {},
    enabled: true,
    ignoreSsl: true,
    name: 'string',
    createdOn: '2019-08-24T14:15:22Z',
    updatedOn: '2019-08-24T14:15:22Z',
    _links: {
      self: {
        href: 'string',
      },
      organism: {
        href: 'string',
        name: null,
        siret: null,
      },
    },
  },
  type: TriggerStrategy.WEBHOOK,

  async onEnable(context) {
    const name = `Subscription ${context.subscriptionId}`;

    await wedofCommon.handleWebhookSubscription(
      ['certificationPartner.aborted'],
      context,
      name
    );
  },

  async onDisable(context) {
    const id = await context.store.get('_webhookId');
    if (id !== null && id !== undefined) {
      await wedofCommon.unsubscribeWebhook(
        id as string,
        context.auth.secret_text
      );
      await context.store.delete('_webhookId');
    }
  },

  async run(context) {
    return [context.payload.body];
  },
});
