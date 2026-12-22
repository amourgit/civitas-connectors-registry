import { createConnector } from "@civitas/connector-sdk";
import { ConnectorCategory } from '@civitas/connector-sdk';
import { parserExpertAuth } from "./lib/common/auth";
import { uploadDocument } from "./lib/actions/upload-document";
import { getExtractedData } from "./lib/actions/get-extracted-data";

export const parserExpert = createConnector({
  displayName: "Parser Expert",
  auth: parserExpertAuth,
  logoUrl: "https://cdn.activepieces.com/pieces/parser-expert.png",
  description: "Parse documents and extract data from PDFs, DOCX files, images, and webpages using Parser Expert's powerful API.",
  categories: [ConnectorCategory.CONTENT_AND_FILES],
  authors: ["onyedikachi-david"],
  actions: [
    uploadDocument,
    getExtractedData,
  ],
  triggers: [],
});
