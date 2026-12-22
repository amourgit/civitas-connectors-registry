
import { createConnector, ConnectorAuth } from "@civitas/connector-sdk";
import { convertTextToJson } from "./lib/actions/convert-text-to-json";
import { convertJsonToText } from "./lib/actions/convert-json-to-text";
import { runJsonataQuery } from "./lib/actions/run-jsonata-query";
import { mergeJson } from "./lib/actions/merge-json";

export const jsonAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  required: true,
  description: 'Please use **test-key** as value for API Key',
});

export const json = createConnector({
  displayName: "JSON",
  description: "Parse, stringify, query and merge JSON data",
  auth: ConnectorAuth.None(),
  logoUrl: "https://cdn.activepieces.com/pieces/new-core/json-helper.svg",
  authors: ["leenmashni","abuaboud","bertrandong", 'sanket-a11y'],
  actions: [convertJsonToText, convertTextToJson, runJsonataQuery, mergeJson],
  triggers: [],
});
