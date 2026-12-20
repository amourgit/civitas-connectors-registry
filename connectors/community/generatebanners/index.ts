import { createPiece } from '@civitas/connector-sdk';
import { renderTemplate } from './actions/renderTemplate.action';
import { PieceCategory } from '@civitas/connector-sdk';
import { generatebannersAuth } from './src/index';
export const generatebanners = createPiece({
  minimumSupportedRelease: '0.30.0',
  logoUrl: 'https://cdn.activepieces.com/pieces/generatebanners.png',
  authors: ['tpatel'],
  categories: [PieceCategory.MARKETING],
  actions: [renderTemplate],
  displayName: 'GenerateBanners',
  triggers: [],
  auth: generatebannersAuth,
});
