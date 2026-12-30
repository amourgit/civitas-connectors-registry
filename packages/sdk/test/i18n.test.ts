import { describe, expect, it } from 'vitest';
import { LocalesEnum } from '@civitas/connector-utils';
import { ConnectorCategory } from '@civitas/connector-types';
import { createAction } from '../src/lib/action/action';
import { connectorTranslation } from '../src/lib/i18n';
import { OutputSchemaField } from '../src/lib/output-schema';
import { createConnector } from '../src/lib/connector';
import { ConnectorMetadata } from '../src/lib/connector-metadata';
import { ConnectorAuth, Property } from '../src/lib/property';
import { createTrigger, TriggerStrategy } from '../src/lib/trigger/trigger';

const buildConnector = (categories: ConnectorCategory[] = []): ConnectorMetadata => JSON.parse(JSON.stringify({
  ...createConnector({
    displayName: 'Mailer',
    categories,
    description: 'Send mail',
    logoUrl: 'https://example.com/logo.png',
    authors: [],
    auth: ConnectorAuth.SecretText({ displayName: 'API key', description: 'Your API key', required: true }),
    actions: [
      createAction({
        name: 'send',
        displayName: 'Send email',
        description: 'Sends an email',
        props: {
          to: Property.ShortText({ displayName: 'To', required: true }),
          format: Property.StaticDropdown({
            displayName: 'Format',
            required: true,
            options: { options: [{ label: 'Plain', value: 'plain' }, { label: 'HTML', value: 'html' }] },
          }),
        },
        run: async () => undefined,
      }),
      createAction({
        name: 'archive',
        displayName: 'Archive',
        description: '',
        props: {},
        run: async () => undefined,
      }),
    ],
    triggers: [],
  }).metadata(),
  name: '@civitas/connector-mailer',
  version: '0.1.0',
  i18n: {
    [LocalesEnum.JAPANESE]: {
      'Mailer': 'メーラー',
      'Send mail': 'メール送信',
      'Your API key': 'あなたのAPIキー',
      'Send email': 'メールを送信',
      'To': '宛先',
      'HTML': 'HTML形式',
    },
  },
}));

const databaseTokenAuth = () =>
  ConnectorAuth.CustomAuth({
    displayName: 'Database Token (recommended)',
    description: 'Scoped, per-table access that works with 2FA.',
    required: true,
    props: {
      apiUrl: Property.ShortText({
        displayName: 'API URL',
        description: 'Your Baserow instance URL.',
        required: true,
      }),
      region: Property.StaticDropdown({
        displayName: 'Region',
        description: 'Where your workspace is hosted.',
        required: true,
        options: {
          disabled: false,
          options: [{ label: 'Europe (EU)', value: 'eu' }],
        },
      }),
      token: ConnectorAuth.SecretText({
        displayName: 'Database Token',
        description: 'Your Baserow database token.',
        required: true,
      }),
    },
  });

const emailPasswordAuth = () =>
  ConnectorAuth.BasicAuth({
    displayName: 'Email & Password (JWT)',
    description: 'Needed to register webhooks automatically.',
    required: true,
    username: {
      displayName: 'Email',
      description: 'Your Baserow account email.',
    },
    password: {
      displayName: 'Password',
      description: 'Your Baserow account password.',
    },
  });

const listRows = () =>
  createAction({
    name: 'list_rows',
    displayName: 'List Rows',
    description: 'List the rows of a table.',
    props: {},
    run: async () => [],
  });

const french: Record<string, string> = {
  'Read and write rows in Baserow.': 'Lire et écrire des lignes dans Baserow.',
  'Database Token (recommended)': 'Jeton de base de données (recommandé)',
  'Scoped, per-table access that works with 2FA.': 'Accès par table, compatible avec la 2FA.',
  'API URL': "URL de l'API",
  'Your Baserow instance URL.': "L'URL de votre instance Baserow.",
  Region: 'Région',
  'Where your workspace is hosted.': 'Où votre espace de travail est hébergé.',
  'Europe (EU)': 'Europe (UE)',
  'Database Token': 'Jeton de base de données',
  'Your Baserow database token.': 'Votre jeton de base de données Baserow.',
  'Email & Password (JWT)': 'E-mail et mot de passe (JWT)',
  'Needed to register webhooks automatically.': 'Nécessaire pour enregistrer les webhooks automatiquement.',
  Email: 'E-mail',
  'Your Baserow account email.': "L'e-mail de votre compte Baserow.",
  Password: 'Mot de passe',
  'Your Baserow account password.': 'Le mot de passe de votre compte Baserow.',
  'List Rows': 'Lister les lignes',
};

const build = (auth: Parameters<typeof createConnector>[0]['auth']): ConnectorMetadata => ({
  ...createConnector({
    displayName: 'Baserow',
    description: 'Read and write rows in Baserow.',
    logoUrl: 'https://example.com/logo.png',
    authors: [],
    auth,
    actions: [listRows()],
    triggers: [],
  }).metadata(),
  name: '@civitas/connector-baserow',
  version: '0.1.0',
  authors: [],
  i18n: { [LocalesEnum.FRENCH]: french },
});

const translate = (auth: Parameters<typeof createConnector>[0]['auth']) =>
  connectorTranslation.translateConnector<ConnectorMetadata>({
    connector: build(auth),
    locale: LocalesEnum.FRENCH,
  });

const methods = (auth: ConnectorMetadata['auth']) => (Array.isArray(auth) ? auth : []);

describe('connectorTranslation.translateConnector', () => {
  it('translates every configured path', () => {
    const translated = connectorTranslation.translateConnector({ connector: buildConnector(), locale: LocalesEnum.JAPANESE });

    expect(translated.description).toBe('メール送信');
    expect(translated.auth).toMatchObject({ displayName: 'API key', description: 'あなたのAPIキー' });
    expect(translated.actions['send'].displayName).toBe('メールを送信');
    expect(translated.actions['send'].props['to'].displayName).toBe('宛先');
    expect(translated.actions['send'].props['format']).toMatchObject({
      options: { options: [{ label: 'Plain', value: 'plain' }, { label: 'HTML形式', value: 'html' }] },
    });
  });

  it('never mutates the input connector', () => {
    const connector = buildConnector();
    const snapshot = structuredClone(connector);

    connectorTranslation.translateConnector({ connector, locale: LocalesEnum.JAPANESE });

    expect(connector).toEqual(snapshot);
  });

  it('shares untranslated subtrees with the input instead of copying them', () => {
    const connector = buildConnector();

    const translated = connectorTranslation.translateConnector({ connector, locale: LocalesEnum.JAPANESE });

    expect(translated.actions['archive']).toBe(connector.actions['archive']);
    expect(translated.triggers).toBe(connector.triggers);
  });

  it('returns the same connector when the locale has no translations', () => {
    const connector = buildConnector();

    expect(connectorTranslation.translateConnector({ connector, locale: LocalesEnum.GERMAN })).toBe(connector);
  });

  it('translates the display name of a core connector', () => {
    const translated = connectorTranslation.translateConnector({ connector: buildConnector([ConnectorCategory.CORE]), locale: LocalesEnum.JAPANESE });

    expect(translated.displayName).toBe('メーラー');
  });

  it('keeps the display name of a non-core connector untranslated', () => {
    const translated = connectorTranslation.translateConnector({ connector: buildConnector([ConnectorCategory.COMMUNICATION]), locale: LocalesEnum.JAPANESE });

    expect(translated.displayName).toBe('Mailer');
  });
});

describe('translateConnector on a connector exposing several auth methods', () => {
  it('translates the display name of every method', () => {
    expect(methods(translate([databaseTokenAuth(), emailPasswordAuth()]).auth).map((method) => method.displayName))
      .toStrictEqual(['Jeton de base de données (recommandé)', 'E-mail et mot de passe (JWT)']);
  });

  it('translates the description of every method', () => {
    expect(methods(translate([databaseTokenAuth(), emailPasswordAuth()]).auth).map((method) => method.description))
      .toStrictEqual([
        'Accès par table, compatible avec la 2FA.',
        'Nécessaire pour enregistrer les webhooks automatiquement.',
      ]);
  });

  it('translates the props of a custom auth method, including dropdown labels', () => {
    expect(methods(translate([databaseTokenAuth(), emailPasswordAuth()]).auth)[0]).toMatchObject({
      props: {
        apiUrl: {
          displayName: "URL de l'API",
          description: "L'URL de votre instance Baserow.",
        },
        region: {
          displayName: 'Région',
          description: 'Où votre espace de travail est hébergé.',
          options: { options: [{ label: 'Europe (UE)', value: 'eu' }] },
        },
        token: {
          displayName: 'Jeton de base de données',
          description: 'Votre jeton de base de données Baserow.',
        },
      },
    });
  });

  it('translates the username and password of a basic auth method', () => {
    expect(methods(translate([databaseTokenAuth(), emailPasswordAuth()]).auth)[1]).toMatchObject({
      username: {
        displayName: 'E-mail',
        description: "L'e-mail de votre compte Baserow.",
      },
      password: {
        displayName: 'Mot de passe',
        description: 'Le mot de passe de votre compte Baserow.',
      },
    });
  });
});

describe('translateConnector on a connector exposing a single auth method', () => {
  it('translates the auth description and props', () => {
    expect(translate(databaseTokenAuth()).auth).toMatchObject({
      description: 'Accès par table, compatible avec la 2FA.',
      props: {
        apiUrl: { displayName: "URL de l'API" },
        region: { options: { options: [{ label: 'Europe (UE)', value: 'eu' }] } },
      },
    });
  });

  it('translates every prop of a custom auth whose props are named username and password', () => {
    const auth = ConnectorAuth.CustomAuth({
      displayName: 'Database Token (recommended)',
      description: 'Scoped, per-table access that works with 2FA.',
      required: true,
      props: {
        apiUrl: Property.ShortText({ displayName: 'API URL', required: true }),
        username: Property.ShortText({ displayName: 'Email', required: true }),
        password: ConnectorAuth.SecretText({ displayName: 'Password', required: true }),
      },
    });
    expect(translate(auth).auth).toMatchObject({
      props: {
        apiUrl: { displayName: "URL de l'API" },
        username: { displayName: 'E-mail' },
        password: { displayName: 'Mot de passe' },
      },
    });
  });

  it('walks past an auth prop named after a path segment', () => {
    const auth = ConnectorAuth.CustomAuth({
      displayName: 'Database Token (recommended)',
      description: 'Scoped, per-table access that works with 2FA.',
      required: true,
      props: {
        description: Property.ShortText({
          displayName: 'API URL',
          description: 'Your Baserow instance URL.',
          required: true,
        }),
      },
    });
    const connector = translate(auth);
    expect(connector.description).toBe('Lire et écrire des lignes dans Baserow.');
    expect(connector.actions['list_rows'].displayName).toBe('Lister les lignes');
    expect(connector.auth).toMatchObject({
      description: 'Accès par table, compatible avec la 2FA.',
      props: { description: { displayName: "URL de l'API" } },
    });
  });

  it('translates the hint text and option descriptions of auth props', () => {
    const auth = ConnectorAuth.CustomAuth({
      displayName: 'Database Token (recommended)',
      required: true,
      props: {
        apiUrl: Property.ShortText({ displayName: 'API URL', placeholder: 'https://baserow.example.com', required: true }),
        region: Property.StaticDropdown({
          displayName: 'Region',
          required: true,
          options: { placeholder: 'Pick a region', options: [{ label: 'Europe (EU)', value: 'eu', description: 'Hosted in Frankfurt' }] },
        }),
      },
    });
    const hints = { 'https://baserow.example.com': 'https://baserow.exemple.fr', 'Pick a region': 'Choisissez une région', 'Hosted in Frankfurt': 'Hébergé à Francfort' };

    for (const translated of [translateWith({ auth, extra: hints }).auth, methods(translateWith({ auth: [auth, emailPasswordAuth()], extra: hints }).auth)[0]]) {
      expect(translated).toMatchObject({
        props: {
          apiUrl: { placeholder: 'https://baserow.exemple.fr' },
          region: { options: { placeholder: 'Choisissez une région', options: [{ label: 'Europe (UE)', description: 'Hébergé à Francfort' }] } },
        },
      });
    }
  });
});

const translateWith = ({ auth, extra }: { auth: Parameters<typeof createConnector>[0]['auth'], extra: Record<string, string> }) =>
  connectorTranslation.translateConnector<ConnectorMetadata>({
    connector: { ...build(auth), i18n: { [LocalesEnum.FRENCH]: { ...french, ...extra } } },
    locale: LocalesEnum.FRENCH,
  });

const buildCrmConnector = (): ConnectorMetadata => JSON.parse(JSON.stringify({
  ...createConnector({
    displayName: 'CRM',
    description: 'Manage contacts',
    logoUrl: 'https://example.com/logo.png',
    authors: [],
    auth: ConnectorAuth.SecretText({ displayName: 'API Key', description: 'Your CRM key', required: true }),
    actions: [
      createAction({
        name: 'create_contact',
        displayName: 'Create Contact',
        description: '',
        props: {
          email: Property.ShortText({ displayName: 'Email', placeholder: 'jane@example.com', required: true }),
          stage: Property.StaticDropdown({
            displayName: 'Stage',
            required: false,
            options: {
              placeholder: 'Keep the current stage',
              options: [{ label: 'Lead', value: 'lead', description: 'Not contacted yet' }, { label: 'Customer', value: 'customer' }],
            },
          }),
          phones: Property.Array({
            displayName: 'Phones',
            required: false,
            properties: {
              number: Property.ShortText({ displayName: 'Number', description: 'With the country code', placeholder: '+1 555 0100', required: true }),
              kind: Property.StaticDropdown({
                displayName: 'Kind',
                required: false,
                options: { placeholder: 'Pick a kind', options: [{ label: 'Mobile', value: 'mobile', description: 'A cell phone' }] },
              }),
            },
          }),
        },
        outputSchema: {
          itemLabel: '{name}',
          fields: [
            { key: 'id', label: 'Contact ID' },
            {
              key: 'owner',
              label: 'Owner',
              description: 'Who owns the contact',
              children: [{ key: 'name', label: 'Owner Name', children: [{ key: 'first', label: 'First Name' }] }],
            },
            { key: 'tags', label: 'Tags', listItems: [{ key: 'title', value: 'title', label: 'Tag Title' }] },
          ],
        },
        run: async () => undefined,
      }),
    ],
    triggers: [
      createTrigger({
        name: 'new_contact',
        displayName: 'New Contact',
        description: '',
        props: {},
        type: TriggerStrategy.POLLING,
        sampleData: {},
        outputSchema: { fields: [{ key: 'email', label: 'Contact Email', format: 'email' }] },
        onEnable: async () => undefined,
        onDisable: async () => undefined,
        run: async () => [],
      }),
    ],
  }).metadata(),
  name: '@civitas/connector-crm',
  version: '0.1.0',
}));

const crmFrench: Record<string, string> = {
  'API Key': 'Clé API',
  'jane@example.com': 'marie@exemple.fr',
  'Keep the current stage': "Garder l'étape actuelle",
  'Not contacted yet': 'Pas encore contacté',
  'Phones': 'Téléphones',
  'Number': 'Numéro',
  'With the country code': 'Avec l’indicatif du pays',
  '+1 555 0100': '+33 1 23 45 67 89',
  'Kind': 'Type',
  'Pick a kind': 'Choisissez un type',
  'Mobile': 'Portable',
  'A cell phone': 'Un téléphone portable',
  'Contact ID': 'ID du contact',
  'Owner': 'Propriétaire',
  'Who owns the contact': 'Qui possède le contact',
  'Owner Name': 'Nom du propriétaire',
  'First Name': 'Prénom',
  'Tag Title': "Titre de l'étiquette",
  'Contact Email': 'E-mail du contact',
};

const translateCrm = (translations: Record<string, string> = crmFrench) =>
  connectorTranslation.translateConnector<ConnectorMetadata>({
    connector: { ...buildCrmConnector(), i18n: { [LocalesEnum.FRENCH]: translations } },
    locale: LocalesEnum.FRENCH,
  });

describe('translateConnector on the connection label, repeatable rows, hint text and outputs', () => {
  it('translates the label of a single auth', () => {
    expect(translateCrm().auth).toMatchObject({ displayName: 'Clé API' });
  });

  it('translates the fields inside repeatable rows', () => {
    expect(translateCrm().actions['create_contact'].props['phones']).toMatchObject({
      displayName: 'Téléphones',
      properties: {
        number: { displayName: 'Numéro', description: 'Avec l’indicatif du pays', placeholder: '+33 1 23 45 67 89' },
        kind: {
          displayName: 'Type',
          options: { placeholder: 'Choisissez un type', options: [{ label: 'Portable', value: 'mobile', description: 'Un téléphone portable' }] },
        },
      },
    });
  });

  it('translates hint text and option descriptions', () => {
    const props = translateCrm().actions['create_contact'].props;

    expect(props['email']).toMatchObject({ placeholder: 'marie@exemple.fr' });
    expect(props['stage']).toMatchObject({
      options: { placeholder: "Garder l'étape actuelle", options: [{ label: 'Lead', description: 'Pas encore contacté' }, { label: 'Customer' }] },
    });
  });

  it('translates output labels and descriptions at every depth', () => {
    const connector = translateCrm();

    expect(connector.actions['create_contact'].outputSchema?.fields).toMatchObject([
      { key: 'id', label: 'ID du contact' },
      {
        key: 'owner',
        label: 'Propriétaire',
        description: 'Qui possède le contact',
        children: [{ key: 'name', label: 'Nom du propriétaire', children: [{ key: 'first', label: 'Prénom' }] }],
      },
      { key: 'tags', listItems: [{ key: 'title', value: 'title', label: "Titre de l'étiquette" }] },
    ]);
    expect(connector.triggers['new_contact'].outputSchema?.fields).toMatchObject([{ key: 'email', label: 'E-mail du contact', format: 'email' }]);
  });

  it('never translates output keys, data paths, formats or item label templates', () => {
    const connector = translateCrm({ ...crmFrench, id: 'identifiant', title: 'titre', email: 'courriel', '{name}': '{nom}' });

    expect(connector.actions['create_contact'].outputSchema).toMatchObject({
      itemLabel: '{name}',
      fields: [{ key: 'id' }, { key: 'owner' }, { key: 'tags', listItems: [{ key: 'title', value: 'title' }] }],
    });
    expect(connector.triggers['new_contact'].outputSchema?.fields[0]).toMatchObject({ key: 'email', format: 'email' });
  });

  it('translates an output label nested deeper than any connector uses today', () => {
    const deepest = Array.from({ length: 10 }).reduce<OutputSchemaField>((child, _, depth) => ({ key: `level${depth}`, children: [child] }), { key: 'leaf', label: 'First Name' });
    const connector = buildCrmConnector();
    connector.actions['create_contact'].outputSchema = { fields: [deepest] };

    const translated = connectorTranslation.translateConnector({ connector: { ...connector, i18n: { [LocalesEnum.FRENCH]: crmFrench } }, locale: LocalesEnum.FRENCH });

    expect(JSON.stringify(translated.actions['create_contact'].outputSchema)).toContain('"label":"Prénom"');
  });

  it('never mutates the input connector', () => {
    const connector = buildCrmConnector();
    const snapshot = structuredClone(connector);

    connectorTranslation.translateConnector({ connector: { ...connector, i18n: { [LocalesEnum.FRENCH]: crmFrench } }, locale: LocalesEnum.FRENCH });

    expect(connector).toEqual(snapshot);
  });
});

const buildDropboxConnector = ({ categories = [], auth = ConnectorAuth.SecretText({ displayName: 'API key', description: 'Your API key', required: true }) }: BuildDropboxConnectorParams = {}): ConnectorMetadata => JSON.parse(JSON.stringify({
  ...createConnector({
    displayName: 'Dropbox',
    categories,
    description: 'Cloud storage',
    logoUrl: 'https://example.com/logo.png',
    authors: [],
    auth,
    actions: [
      createAction({
        name: 'upload_file',
        displayName: 'Upload File',
        description: 'Upload a file',
        propertyGroups: [
          { key: 'target', display: 'section', label: 'Target', icon: 'folder', props: ['path'] },
          { key: 'options', display: 'section', label: 'Options', description: 'How to write', icon: 'sliders', props: ['mode', 'dupes', 'empty'] },
        ],
        props: {
          path: Property.ShortText({ displayName: 'Path', description: 'Where to upload', required: true }),
          mode: Property.StaticDropdown({
            displayName: 'Write Mode',
            required: true,
            options: { options: [{ label: 'Add', value: 'add' }, { label: 'Overwrite', value: 'overwrite' }, { label: 'Ten', value: 10 }, { label: 'Off', value: false }] as never },
          }),
          dupes: Property.StaticDropdown({
            displayName: 'Duplicates',
            required: false,
            options: { options: [{ label: 'First', value: 'x' }, { label: 'Second', value: 'x' }, { label: 'Third', value: 'y' }] },
          }),
          empty: Property.ShortText({ displayName: 'Empty', description: '', required: false }),
        },
        run: async () => undefined,
      }),
    ],
    triggers: [
      createTrigger({
        name: 'new_file',
        displayName: 'New File',
        description: 'Fires on a new file',
        props: {},
        type: TriggerStrategy.POLLING,
        sampleData: {},
        onEnable: async () => undefined,
        onDisable: async () => undefined,
        run: async () => [],
      }),
    ],
  }).metadata(),
  name: '@civitas/connector-dropbox',
  version: '0.1.0',
}));

describe('connectorTranslation.translatableTextByJsonPath', () => {
  it('returns one concrete path per translatable string', () => {
    expect(connectorTranslation.translatableTextByJsonPath({ connector: buildDropboxConnector() })).toEqual({
      'description': 'Cloud storage',
      'auth.displayName': 'API key',
      'auth.description': 'Your API key',
      'actions.upload_file.displayName': 'Upload File',
      'actions.upload_file.description': 'Upload a file',
      'actions.upload_file.props.path.displayName': 'Path',
      'actions.upload_file.props.path.description': 'Where to upload',
      'actions.upload_file.props.mode.displayName': 'Write Mode',
      'actions.upload_file.props.dupes.displayName': 'Duplicates',
      'actions.upload_file.props.empty.displayName': 'Empty',
      'actions.upload_file.props.mode.options.options[value=add].label': 'Add',
      'actions.upload_file.props.mode.options.options[value=overwrite].label': 'Overwrite',
      'actions.upload_file.props.mode.options.options[value=10].label': 'Ten',
      'actions.upload_file.props.mode.options.options[value=false].label': 'Off',
      'actions.upload_file.props.dupes.options.options[0].label': 'First',
      'actions.upload_file.props.dupes.options.options[1].label': 'Second',
      'actions.upload_file.props.dupes.options.options[value=y].label': 'Third',
      'actions.upload_file.propertyGroups[key=target].label': 'Target',
      'actions.upload_file.propertyGroups[key=options].label': 'Options',
      'actions.upload_file.propertyGroups[key=options].description': 'How to write',
      'triggers.new_file.displayName': 'New File',
      'triggers.new_file.description': 'Fires on a new file',
    });
  });

  it('keeps an option path stable when options are reordered or inserted', () => {
    const connector = buildDropboxConnector();
    const mode = connector.actions['upload_file'].props['mode'];
    const reordered = structuredClone(connector);
    const options = [{ label: 'New', value: 'new' }, { label: 'Overwrite', value: 'overwrite' }, { label: 'Add', value: 'add' }];
    reordered.actions['upload_file'].props['mode'] = { ...mode, options: { disabled: false, options } } as never;

    const paths = connectorTranslation.translatableTextByJsonPath({ connector: reordered });

    expect(paths['actions.upload_file.props.mode.options.options[value=add].label']).toBe('Add');
    expect(paths['actions.upload_file.props.mode.options.options[value=overwrite].label']).toBe('Overwrite');
  });

  it('includes the display name of core connectors only', () => {
    expect(connectorTranslation.translatableTextByJsonPath({ connector: buildDropboxConnector({ categories: [ConnectorCategory.CORE] }) })['displayName']).toBe('Dropbox');
    expect(connectorTranslation.translatableTextByJsonPath({ connector: buildDropboxConnector() })['displayName']).toBeUndefined();
  });

  it('extracts custom auth props', () => {
    const auth = ConnectorAuth.CustomAuth({
      description: 'Connect',
      required: true,
      props: {
        region: Property.StaticDropdown({ displayName: 'Region', required: true, options: { options: [{ label: 'Europe', value: 'eu' }] } }),
      },
    });

    expect(connectorTranslation.translatableTextByJsonPath({ connector: buildDropboxConnector({ auth: auth as never }) })).toMatchObject({
      'auth.description': 'Connect',
      'auth.props.region.displayName': 'Region',
      'auth.props.region.options.options[value=eu].label': 'Europe',
    });
  });

  it('covers every method of a multi-auth array, matching the runtime which translates them', () => {
    const connector = { ...buildDropboxConnector(), auth: [ConnectorAuth.SecretText({ displayName: 'Key', description: 'Multi', required: true })] };

    expect(Object.keys(connectorTranslation.translatableTextByJsonPath({ connector })).filter((path) => path.startsWith('auth'))).toEqual(['auth[0].description', 'auth[0].displayName']);
  });

  it('covers exactly the strings the runtime translates', () => {
    const connector = buildDropboxConnector();
    const textByJsonPath = connectorTranslation.translatableTextByJsonPath({ connector });
    const translations = Object.fromEntries(Object.values(textByJsonPath).map((english) => [english, `«${english}»`]));

    const translated = connectorTranslation.translateConnector({ connector: { ...connector, i18n: { [LocalesEnum.FRENCH]: translations } }, locale: LocalesEnum.FRENCH });
    const roundTrip = connectorTranslation.translatableTextByJsonPath({ connector: translated });

    expect(Object.keys(roundTrip)).toEqual(Object.keys(textByJsonPath));
    expect(Object.values(roundTrip).every((text) => text.startsWith('«'))).toBe(true);
  });

  it('falls back to the index for an element without a value or key', () => {
    const connector = { actions: { send: { props: { format: { options: { options: [{ label: 'No value' }, { label: 'Has value', value: 'v' }] } } } } } };

    expect(connectorTranslation.translatableTextByJsonPath({ connector })).toEqual({
      'actions.send.props.format.options.options[0].label': 'No value',
      'actions.send.props.format.options.options[value=v].label': 'Has value',
    });
  });

  it('returns a path for the auth label, repeatable rows, hint text and output labels', () => {
    expect(connectorTranslation.translatableTextByJsonPath({ connector: buildCrmConnector() })).toEqual({
      'description': 'Manage contacts',
      'auth.displayName': 'API Key',
      'auth.description': 'Your CRM key',
      'actions.create_contact.displayName': 'Create Contact',
      'actions.create_contact.props.email.displayName': 'Email',
      'actions.create_contact.props.stage.displayName': 'Stage',
      'actions.create_contact.props.phones.displayName': 'Phones',
      'actions.create_contact.props.email.placeholder': 'jane@example.com',
      'actions.create_contact.props.stage.options.placeholder': 'Keep the current stage',
      'actions.create_contact.props.stage.options.options[value=lead].label': 'Lead',
      'actions.create_contact.props.stage.options.options[value=customer].label': 'Customer',
      'actions.create_contact.props.stage.options.options[value=lead].description': 'Not contacted yet',
      'actions.create_contact.props.phones.properties.number.displayName': 'Number',
      'actions.create_contact.props.phones.properties.kind.displayName': 'Kind',
      'actions.create_contact.props.phones.properties.number.description': 'With the country code',
      'actions.create_contact.props.phones.properties.number.placeholder': '+1 555 0100',
      'actions.create_contact.props.phones.properties.kind.options.placeholder': 'Pick a kind',
      'actions.create_contact.props.phones.properties.kind.options.options[value=mobile].label': 'Mobile',
      'actions.create_contact.props.phones.properties.kind.options.options[value=mobile].description': 'A cell phone',
      'actions.create_contact.outputSchema.fields[key=id].label': 'Contact ID',
      'actions.create_contact.outputSchema.fields[key=owner].label': 'Owner',
      'actions.create_contact.outputSchema.fields[key=owner].description': 'Who owns the contact',
      'actions.create_contact.outputSchema.fields[key=owner].children[key=name].label': 'Owner Name',
      'actions.create_contact.outputSchema.fields[key=owner].children[key=name].children[key=first].label': 'First Name',
      'actions.create_contact.outputSchema.fields[key=tags].label': 'Tags',
      'actions.create_contact.outputSchema.fields[key=tags].listItems[value=title].label': 'Tag Title',
      'triggers.new_contact.displayName': 'New Contact',
      'triggers.new_contact.outputSchema.fields[key=email].label': 'Contact Email',
    });
  });

  it('covers exactly the strings the runtime translates in repeatable rows, hint text and outputs', () => {
    const connector = buildCrmConnector();
    const textByJsonPath = connectorTranslation.translatableTextByJsonPath({ connector });
    const translations = Object.fromEntries(Object.values(textByJsonPath).map((english) => [english, `«${english}»`]));

    const translated = connectorTranslation.translateConnector({ connector: { ...connector, i18n: { [LocalesEnum.FRENCH]: translations } }, locale: LocalesEnum.FRENCH });
    const roundTrip = connectorTranslation.translatableTextByJsonPath({ connector: translated });

    expect(Object.keys(roundTrip)).toEqual(Object.keys(textByJsonPath));
    expect(Object.values(roundTrip).every((text) => text.startsWith('«'))).toBe(true);
  });
});

type BuildDropboxConnectorParams = {
  categories?: ConnectorCategory[]
  auth?: ReturnType<typeof ConnectorAuth.SecretText> | ReturnType<typeof ConnectorAuth.CustomAuth>
}
