import { createMockActionContext } from '@civitas/connector-sdk'
import { markdownToJiraFormat } from '../src/lib/actions/markdown-to-jira-format'

// Témoin du comportement de la chaîne markdown-it / linkify-it utilisée par les transformateurs Atlassian.
describe('markdown → ADF', () => {
  it('convertit titres, styles, listes, code et liens (y compris détectés)', async () => {
    const markdown = '# Titre\n\n**gras** _italique_ ~~barré~~ `code` [lien](https://example.org/a) voir https://example.org/auto et contact@example.org\n\n- un\n- deux\n\n1. premier\n\n```js\nconst a = 1\n```\n\n> cité\n'
    const adf = await markdownToJiraFormat.run(createMockActionContext({ propsValue: { markdown } as never }) as never)
    expect(adf).toMatchSnapshot()
  })
})
