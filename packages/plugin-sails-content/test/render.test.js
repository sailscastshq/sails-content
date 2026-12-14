const assert = require('node:assert/strict')
const fs = require('fs')
const os = require('os')
const path = require('path')
const test = require('node:test')

const render = require('../lib/render')

function renderMarkdown(markdown) {
  const tempDir = fs.mkdtempSync(
    path.join(os.tmpdir(), 'sails-content-render-')
  )
  const layoutPath = path.join(tempDir, 'layout.ejs')
  const markdownPath = path.join(tempDir, 'post.md')

  fs.writeFileSync(layoutPath, '<main><%- content %></main>')
  fs.writeFileSync(
    markdownPath,
    ['---', `layout: ${layoutPath}`, '---', '', markdown].join('\n')
  )

  return render(markdownPath, {
    layout: layoutPath,
    locals: {}
  }).renderedHtml
}

test('render supports the conservative markdown preset', () => {
  const renderedHtml = renderMarkdown(
    [
      '| Item | Amount |',
      '| --- | --- |',
      '| Your design fee | N500,000 |',
      '',
      'This was ~~old~~ but the docs now say visit https://example.com.',
      '',
      'Keep foo_bar_baz literal.',
      '',
      '\\<div>escaped example\\</div>'
    ].join('\n')
  )

  assert.match(renderedHtml, /<table>/)
  assert.match(renderedHtml, /<del>old<\/del>/)
  assert.match(
    renderedHtml,
    /<a href="https:\/\/example\.com">https:\/\/example\.com<\/a>\./
  )
  assert.match(renderedHtml, /foo_bar_baz/)
  assert.doesNotMatch(renderedHtml, /foo<em>bar<\/em>baz/)
  assert.match(renderedHtml, /&lt;div&gt;escaped example&lt;\/div&gt;/)
})

test('render preserves fenced code blocks', () => {
  const renderedHtml = renderMarkdown(
    ['```js', 'console.log(1)', '```'].join('\n')
  )

  assert.match(
    renderedHtml,
    /<pre><code class="js language-js">console\.log\(1\)/
  )
})

test('a layout gets the page its own slug and URL path', () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sails-content-page-'))
  const blogDir = path.join(tempDir, 'blog')
  fs.mkdirSync(blogDir)
  const layoutPath = path.join(tempDir, 'layout.ejs')
  const markdownPath = path.join(blogDir, 'hello-world.md')

  fs.writeFileSync(
    layoutPath,
    '<link rel="canonical" href="https://example.com<%= page.path %>"><%= page.slug %>'
  )
  fs.writeFileSync(
    markdownPath,
    ['---', 'title: Hello', '---', '', 'Hi'].join('\n')
  )

  const { renderedHtml } = render(markdownPath, {
    layout: layoutPath,
    inputDir: blogDir,
    locals: {}
  })

  assert.match(
    renderedHtml,
    /<link rel="canonical" href="https:\/\/example\.com\/blog\/hello-world\/">/
  )
  assert.match(renderedHtml, /hello-world$/)
})

test('a `page` local passed by the app or to a partial is kept', () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sails-content-page-'))
  const layoutPath = path.join(tempDir, 'layout.ejs')
  const markdownPath = path.join(tempDir, 'post.md')

  fs.writeFileSync(
    layoutPath,
    "<%= page %> <%- partial('pager.ejs', { page: 2 }) %>"
  )
  fs.writeFileSync(path.join(tempDir, 'pager.ejs'), 'page <%= page %>')
  fs.writeFileSync(markdownPath, 'Hi')

  const { renderedHtml } = render(markdownPath, {
    layout: layoutPath,
    inputDir: tempDir,
    locals: { page: 'blog' }
  })

  assert.equal(renderedHtml, 'blog page 2')
})

test('the published path matches where the page is written', () => {
  const pagePath = require('../lib/page-path')

  assert.deepEqual(pagePath('hello-world.md', 'content/blog'), {
    slug: 'hello-world',
    path: '/blog/hello-world/',
    outputDirectory: path.join('.tmp', 'public', 'blog', 'hello-world')
  })
  assert.deepEqual(pagePath('about.md', 'content'), {
    slug: 'about',
    path: '/about/',
    outputDirectory: path.join('.tmp', 'public', 'about')
  })
  assert.deepEqual(pagePath('été 2026.md', 'content'), {
    slug: 'été 2026',
    path: '/%C3%A9t%C3%A9%202026/',
    outputDirectory: path.join('.tmp', 'public', 'été 2026')
  })
})
