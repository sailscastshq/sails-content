const fs = require('fs')
const path = require('path')
const matter = require('gray-matter')
const showdown = require('showdown')
const ejs = require('ejs')
const pagePath = require('./page-path')

function render(filePath, config) {
  const fileContent = fs.readFileSync(filePath, 'utf8')
  const { data, content } = matter(fileContent)

  const layout = data.layout || config.layout
  const layoutDir = path.dirname(layout)

  // The page's own slug and URL path, so a layout can build its canonical
  // link, `og:url` or structured data without repeating them in frontmatter.
  // Goes first below, so that an app's own `page` local still wins.
  const { slug, path: urlPath } = pagePath(
    path.basename(filePath),
    config.inputDir || path.dirname(filePath)
  )
  const page = { slug, path: urlPath }

  const converter = new showdown.Converter({
    ghCompatibleHeaderId: true,
    tables: true,
    strikethrough: true,
    simplifiedAutoLink: true,
    excludeTrailingPunctuationFromURLs: true,
    literalMidWordUnderscores: true,
    backslashEscapesHTMLTags: true
  })
  const htmlContent = converter.makeHtml(content)

  // Partial function that mimics Sails.js partial() behavior
  const partial = (partialPath, locals = {}) => {
    const resolvedPath = path.resolve(layoutDir, partialPath)
    return ejs.render(
      fs.readFileSync(resolvedPath, 'utf8'),
      {
        page,
        ...config.locals,
        ...locals,
        data,
        content: htmlContent,
        partial
      },
      { filename: resolvedPath }
    )
  }

  const layoutContent = fs.readFileSync(layout, 'utf8')
  const renderedHtml = ejs.render(
    layoutContent,
    {
      page,
      ...config.locals,
      data,
      content: htmlContent,
      partial
    },
    { filename: layout }
  )

  return { data, renderedHtml }
}

module.exports = render
