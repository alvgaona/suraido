// Code themes in the site palette. Mostly monochrome, racing red for keywords and tags, a pale
// rose for strings. Used by the docs (astro.config.mjs) and the home page code explorer.

const scopes = {
  comment: ['comment', 'punctuation.definition.comment'],
  keyword: [
    'keyword',
    'storage',
    'storage.type',
    'storage.modifier',
    'keyword.control',
    'keyword.operator.new',
    'keyword.operator.expression',
    'variable.language',
    'entity.name.tag',
    'punctuation.definition.tag',
    'support.type.property-name.json',
  ],
  string: ['string', 'string.quoted', 'string.template', 'punctuation.definition.string', 'markup.inline.raw'],
  constant: ['constant.numeric', 'constant.language', 'constant.other', 'support.constant', 'keyword.other.unit'],
  fn: ['entity.name.function', 'support.function', 'meta.function-call', 'entity.name.type', 'support.class', 'entity.other.inherited-class'],
  attr: ['entity.other.attribute-name', 'support.type.property-name', 'meta.object-literal.key', 'variable.other.property', 'variable.parameter'],
  punct: ['punctuation', 'meta.brace', 'keyword.operator', 'meta.embedded.expression punctuation'],
  heading: ['markup.heading', 'entity.name.section'],
};

function theme(name, type, c) {
  const rule = (scope, foreground, fontStyle) => ({ scope, settings: { foreground, ...(fontStyle && { fontStyle }) } });
  return {
    name,
    type,
    colors: { 'editor.background': c.bg, 'editor.foreground': c.fg },
    tokenColors: [
      rule(scopes.punct, c.punct),
      rule(scopes.attr, c.attr),
      rule(scopes.fn, c.fn),
      rule(scopes.constant, c.constant),
      rule(scopes.string, c.string),
      rule(scopes.keyword, c.keyword),
      rule(scopes.heading, c.keyword, 'bold'),
      rule(scopes.comment, c.comment, 'italic'),
    ],
  };
}

export const suraidoDark = theme('suraido-dark', 'dark', {
  bg: '#0b0b0b',
  fg: '#dfe5eb',
  keyword: '#ef233c',
  string: '#ffb3bd',
  constant: '#ff7a8c',
  fn: '#ffffff',
  attr: '#9aa5b1',
  punct: '#6b7280',
  comment: '#5b626c',
});

export const suraidoLight = theme('suraido-light', 'light', {
  bg: '#e8ecf0',
  fg: '#010101',
  keyword: '#c8102e',
  string: '#8f1d33',
  constant: '#b3122e',
  fn: '#010101',
  attr: '#4a505b',
  punct: '#6b7280',
  comment: '#6f7782',
});

export const codeThemes = { light: suraidoLight, dark: suraidoDark };
