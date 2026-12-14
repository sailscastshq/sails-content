const fs = require('fs')
const path = require('path')
const pagePath = require('./page-path')

function writeHtmlToOutput(renderedHtml, mdFile, inputDir) {
  const { outputDirectory } = pagePath(mdFile, inputDir)

  fs.mkdirSync(outputDirectory, { recursive: true })

  const outputFilePath = path.join(outputDirectory, 'index.html')
  fs.writeFileSync(outputFilePath, renderedHtml, 'utf8')

  return outputFilePath
}

module.exports = writeHtmlToOutput
