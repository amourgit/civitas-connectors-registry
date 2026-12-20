import { Property } from '@civitas/connector-sdk';

export const transcriptIdProp = Property.ShortText({
  displayName: 'Transcript ID',
  description: 'Found in the output of the Transcribe step.',
  required: true,
});
