import { Property } from '@civitas/connector-sdk';

export const symbolProp = Property.ShortText({
  displayName: 'Symbol',
  description: "Base asset then quote asset. Case, spaces and '/' are ignored.",
  placeholder: 'BTCUSDT',
  required: true,
});
