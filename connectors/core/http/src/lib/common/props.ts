import { Property } from '@civitas/connector-sdk';
import { HttpMethod } from '@civitas/connector-common';

const httpMethodDropdownOptions = Object.values(HttpMethod).map((m) => ({
  label: m,
  value: m,
}));

export const httpMethodDropdown = Property.StaticDropdown<HttpMethod>({
  displayName: 'Method',
  description: 'GET reads data, POST creates it.',
  required: true,
  defaultValue: HttpMethod.GET,
  options: { options: httpMethodDropdownOptions },
});
