import { createAction, Property } from '@civitas/connector-sdk';
import { httpClient, HttpMethod } from '@civitas/connector-common';
import { freshdeskAuth } from '../..';

export const getContactFromID = createAction({
  auth: freshdeskAuth,
  name: 'get_contact_from_id',
  classification: 'READ',
  displayName: 'Get Contact from ID',
  description: 'Get contacts details from Freshdesk using ID number.',
  audience: 'both',
  usageHints: { description: 'Fetch the full details of a single Freshdesk contact by its numeric contact ID. Use when you already have a specific contact ID and need its record; to look up contacts by email, phone, or other attributes use Get Freshdesk Contacts instead. Requires a valid contact ID. Read-only and idempotent.', idempotent: true },

  props: {
    contactid: Property.ShortText({
      displayName: 'Contact ID number',
      description: 'The ID number of the contact',
      required: true,
    }),
  },

  async run(context) {
    const FDapiToken = context.auth.props.access_token;
    const FDcontactID = context.propsValue.contactid;

    const headers = {
      Authorization: FDapiToken,
      'Content-Type': 'application/json',
    };

    // Remove trailing slash from base_url
    const baseUrl = context.auth.props.base_url.replace(/\/$/, '');
    // not needed for gettickets ?${queryParams.toString()}
    const url = `${baseUrl}/api/v2/contacts/${FDcontactID}`;
    const httprequestdata = {
      method: HttpMethod.GET,
      url,
      headers,
    };
    const response = await httpClient.sendRequest(httprequestdata);

    if (response.status == 200) {
      return response.body;
    } else {
      return response;
    }
  },
});
