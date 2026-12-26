/**
 * sails-content hook
 *
 * @description :: A hook definition.  Extends Sails by adding shadow routes, implicit actions, and/or initialization logic.
 * @docs        :: https://sailsjs.com/docs/concepts/extending-sails/hooks
 */
const pluginSailsContent = require('plugin-sails-content')
module.exports = function defineSailsContentHook(sails) {
  return {
    defaults: {
      content: {
        inputDir: 'content', // Default content directory
        outputDir: '.tmp/public',
        output: 'static' // creates the .html files for all your .md files in content at build time.
      }
    },
    /**
     * Runs when this Sails app loads/lifts.
     */
    initialize: async function () {
      sails.log.info('Initializing custom hook (`sails-content`)')

      if (sails.config.content.output == 'static') {
        // Shipwright's Rsbuild build is what generates the pages
        if (!sails.hooks.shipwright) {
          sails.log.warn(
            'sails-content: Not generating pages because `sails-hook-shipwright` is disabled or not installed.'
          )
          return
        }

        const { build } = sails.config.shipwright
        // Shipwright isn't building anything, e.g. the pages already exist
        if (!build) return

        sails.config.content.locals = sails.config.views.locals || {}

        sails.config.content.locals.shipwright = {
          scripts: sails.hooks.shipwright.scripts,
          styles: sails.hooks.shipwright.styles
        }

        build.plugins = [
          ...(build.plugins || []),
          pluginSailsContent(sails.config.content)
        ]
      }
    }
  }
}
