import { describe, expect, it } from 'vitest';
import { LocalesEnum } from '@civitas/connector-utils';
import { createAction } from '../src/lib/action/action';
import { createTrigger, TriggerStrategy } from '../src/lib/trigger/trigger';
import { createConnector } from '../src/lib/connector';
import { connectorTranslation } from '../src/lib/i18n';
import { ConnectorAuth, Property } from '../src/lib/property';
import { ConnectorMetadataModel } from '../src/lib/connector-metadata';

const action = createAction({
  name: 'update_item',
  displayName: 'Update Item',
  description: 'Updates an item.',
  propertyGroups: [
    { key: 'item', display: 'section', label: 'Item to Update', icon: 'tag', props: ['item_id'] },
    { key: 'unlabelled', display: 'section', props: ['name'] },
  ],
  props: {
    item_id: Property.ShortText({ displayName: 'Item ID', required: true }),
    name: Property.ShortText({ displayName: 'Name', required: false }),
  },
  run: async () => undefined,
});

const trigger = createTrigger({
  name: 'new_item',
  displayName: 'New Item',
  description: 'Fires when an item is created.',
  type: TriggerStrategy.WEBHOOK,
  propertyGroups: [
    { key: 'watch', display: 'section', label: 'Where to Watch', icon: 'inbox', props: ['folder'] },
  ],
  props: {
    folder: Property.ShortText({ displayName: 'Folder', required: true }),
  },
  sampleData: {},
  onEnable: async () => undefined,
  onDisable: async () => undefined,
  run: async () => [],
});

const translate = (i18n: Record<string, string>): ConnectorMetadataModel => {
  const metadata = createConnector({
    displayName: 'Test',
    logoUrl: 'https://example.com/logo.png',
    auth: ConnectorAuth.None(),
    authors: [],
    actions: [action],
    triggers: [trigger],
  }).metadata();
  const connector: ConnectorMetadataModel = {
    ...metadata,
    authors: [],
    name: '@civitas/connector-test',
    version: '0.0.1',
    projectUsage: 0,
    i18n: { [LocalesEnum.GERMAN]: i18n },
  };
  return connectorTranslation.translateConnector({ connector, locale: LocalesEnum.GERMAN });
};

describe('connectorTranslation.translateConnector', () => {
  it('translates section labels on actions and triggers', () => {
    const translated = translate({
      'Item to Update': 'Zu aktualisierendes Element',
      'Where to Watch': 'Zu beobachten',
    });
    expect(translated.actions['update_item'].propertyGroups?.[0].label).toBe('Zu aktualisierendes Element');
    expect(translated.triggers['new_item'].propertyGroups?.[0].label).toBe('Zu beobachten');
  });

  it('leaves a group without a label and an untranslated label as they are', () => {
    const translated = translate({});
    expect(translated.actions['update_item'].propertyGroups?.[0].label).toBe('Item to Update');
    expect(translated.actions['update_item'].propertyGroups?.[1].label).toBeUndefined();
  });
});
