const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync('app.js', 'utf8');
const start = source.indexOf('const articles=[');
const end = source.indexOf('];\nconst categories=', start);
assert.notEqual(start, -1, 'article catalogue declaration must exist');
assert.notEqual(end, -1, 'article catalogue must end before category metadata');

const sandbox = {};
vm.runInNewContext(source.slice(start, end + 2) + ';globalThis.__articles = articles;', sandbox);
const articles = Array.from(sandbox.__articles);

test('catalogue contains the documented 81 articles', () => {
  assert.equal(articles.length, 81);
});

test('article identifiers are present and unique', () => {
  const ids = articles.map(article => article.id);
  assert.ok(ids.every(id => typeof id === 'string' && id.length > 0));
  assert.equal(new Set(ids).size, ids.length);
});

test('category counts match the visible catalogue metadata', () => {
  const counts = articles.reduce((result, article) => {
    result[article.cat] = (result[article.cat] || 0) + 1;
    return result;
  }, {});
  assert.deepEqual({ ...counts }, { geo: 46, science: 2, fiction: 31, space: 2 });
});

test('articles have readable content and at least one section', () => {
  for (const article of articles) {
    assert.ok(article.title, `missing title for ${article.id}`);
    assert.ok(article.lead, `missing lead for ${article.id}`);
    assert.ok(Array.isArray(article.sections) && article.sections.length > 0,
      `missing sections for ${article.id}`);
    assert.ok(article.sections.every(section =>
      Array.isArray(section) && section.length === 2 && section.every(Boolean)),
    `invalid section in ${article.id}`);
  }
});
