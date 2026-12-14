const path = require('path')

/**
 * Where a Markdown file is published: its slug, the URL path it is served
 * at, and the folder its `index.html` is written to. One rule for both, so a
 * layout's canonical link can't drift from where the page actually lands.
 *
 * @param {string} mdFile - The Markdown file's name, e.g. `hello-world.md`.
 * @param {string} inputDir - The folder it was read from.
 * @returns {{slug: string, path: string, outputDirectory: string}}
 */
function pagePath(mdFile, inputDir) {
  const slug = path.basename(mdFile, path.extname(mdFile))
  const parentDirName = inputDir !== 'content' ? path.basename(inputDir) : ''
  const segments = parentDirName ? [parentDirName, slug] : [slug]
  return {
    slug,
    path: `/${segments.map(encodeURIComponent).join('/')}/`,
    outputDirectory: path.join('.tmp', 'public', ...segments)
  }
}

module.exports = pagePath
