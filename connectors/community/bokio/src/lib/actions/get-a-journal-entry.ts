import { createAction, Property } from '@civitas/connector-sdk';
import { bokioAuth } from '../common/auth';
import { makeRequest } from '../common/client';
import { HttpMethod } from '@civitas/connector-common';

export const getAJournalEntry = createAction({
  auth: bokioAuth,
  name: 'getAJournalEntry',
  classification: 'READ',
  displayName: 'Get a journal entry',
  description: 'Retrieve a specific journal entry by its ID',
  audience: 'both',
  usageHints: { description: 'Retrieves a single journal entry from a Bokio company by its UUID. Use when you already have the journal entry ID and need its full bookkeeping details. Idempotent read-only lookup.', idempotent: true },
  props: {
    journalEntryId: Property.ShortText({
      displayName: 'Journal Entry ID',
      description: 'UUID of the journal entry',
      required: true,
    }),
  },
  async run(context) {
    const { journalEntryId } = context.propsValue;
    const { api_key, companyId } = context.auth.props;

    const response = await makeRequest(
      api_key,
      HttpMethod.GET,
      `/companies/${companyId}/journal-entries/${journalEntryId}`
    );

    return response;
  },
});
