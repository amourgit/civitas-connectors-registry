import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import {
  createContact,
  createNote,
  createProject,
  addHouseholdMember,
  createHousehold,
  createEvent,
  createOpportunity,
  createTask,
  startWorkflow,
  findContact,
  findTask
} from './lib/actions';
import { 
  newTask, 
  newContact, 
  newEvent, 
  newOpportunity 
} from './lib/triggers';

export const wealthboxAuth = ConnectorAuth.SecretText({
  displayName: 'API Access Token',
  description: 'Enter your Wealthbox API access token. Get it from Settings → API Access Tokens in your Wealthbox account.',
  required: true,
});
    export const wealthbox = createConnector({
      displayName: "Wealthbox",
      auth: wealthboxAuth,
      logoUrl: "asset:logos/wealthbox.png",
      authors: [],
      actions: [
        createContact,
        createNote,
        createProject,
        addHouseholdMember,
        createHousehold,
        createEvent,
        createOpportunity,
        createTask,
        startWorkflow,
        findContact,
        findTask
      ],
      triggers: [
        newTask,
        newContact,
        newEvent,
        newOpportunity
      ],
    });
    