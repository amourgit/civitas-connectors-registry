import { ConnectorAuth, createConnector } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { convertJsonToXml } from './lib/actions/convert-json-to-xml';
import { convertXmlToJson } from './lib/actions/convert-xml-to-json';
import { createXml } from './lib/actions/create-xml';

export const xml = createConnector({
  displayName: 'XML',
  description: 'Extensible Markup Language for storing and transporting data',

  logoUrl: 'https://cdn.activepieces.com/pieces/xml.png',
  categories: [ConnectorCategory.CORE],
  auth: ConnectorAuth.None(),
  authors: ["Willianwg","kishanprmr","AbdulTheActivePiecer","khaledmashaly","abuaboud"],
  actions: [convertJsonToXml, convertXmlToJson, createXml],
  triggers: [],
});
