import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { imageToBase64 } from './lib/actions/image-to-base64.action';
import { getMetaData } from './lib/actions/get-metadata.action';
import { cropImage } from './lib/actions/crop-image.action';
import { rotateImage } from './lib/actions/rotate-image.action';
import { resizeImage } from './lib/actions/resize-Image.action';
import { compressImage } from './lib/actions/compress-image.actions';
import { convertImageFormat } from './lib/actions/convert-image.action';

export const imageHelper = createConnector({
  requires: ['files'],
  displayName: 'Image Helper',
  description: 'Crop, resize, rotate, compress and convert images.',

  auth: ConnectorAuth.None(),
  logoUrl: 'asset:logos/new-core/image-helper.svg',
  authors: [],
  categories: [ConnectorCategory.CORE],
  actions: [imageToBase64, getMetaData, cropImage, rotateImage, resizeImage, compressImage, convertImageFormat],
  triggers: [],
});
