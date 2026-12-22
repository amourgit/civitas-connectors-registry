import { HttpMethod } from '@civitas/connector-common';
import { createAction, Property } from '@civitas/connector-sdk';
import { jotformAuth } from '../../auth';
import { jotformCommon } from '../../common';
import { jotformGetFormPropertiesOutputSchema } from '../../output-schemas';

export const getFormProperties = createAction({
  auth: jotformAuth,
  name: 'jotform_get_form_properties',
  outputSchema: jotformGetFormPropertiesOutputSchema,
  classification: 'READ',
  displayName: 'Get Form Properties',
  description: "Get all of a form's properties.",
  audience: 'ai',
  usageHints: {
    description:
      "Returns all of a form's properties as a key/value map: title, height, theme and style settings.",
    idempotent: true,
  },
  props: {
    formId: Property.ShortText({
      displayName: 'Form ID',
      description: 'The ID of the form, from List Forms.',
      required: true,
    }),
  },
  async run(context) {
    return jotformCommon.request({
      method: HttpMethod.GET,
      path: `/form/${context.propsValue.formId}/properties`,
      apiKey: context.auth.props.apiKey,
      region: context.auth.props.region,
    });
  },
});
