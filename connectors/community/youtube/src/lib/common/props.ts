import { Property } from '@civitas/connector-sdk';

export const channelIdentifier = Property.ShortText({
  displayName: 'Channel',
  description: "Paste the channel's URL, its @handle, or its ID.",
  placeholder: '@GoogleDevelopers',
  required: true,
});
