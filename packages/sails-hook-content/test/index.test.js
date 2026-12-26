const assert = require('node:assert/strict')
const test = require('node:test')
const defineSailsContentHook = require('../lib')

function createSails({ build = {}, hooks } = {}) {
  const warnings = []
  return {
    warnings,
    config: {
      content: { inputDir: 'content', output: 'static' },
      views: { locals: {} },
      shipwright: { build }
    },
    hooks: hooks || { shipwright: { scripts: () => '', styles: () => '' } },
    log: { info() {}, warn: (message) => warnings.push(message) }
  }
}

function pluginNames(sails) {
  return sails.config.shipwright.build.plugins.map(({ name }) => name)
}

test('warns instead of crashing when Shipwright is disabled', async () => {
  const sails = createSails({ hooks: {} })
  delete sails.config.shipwright

  await defineSailsContentHook(sails).initialize()

  assert.equal(sails.warnings.length, 1)
  assert.match(sails.warnings[0], /sails-hook-shipwright/)
})

test('adds its plugin when no other Rsbuild plugins are configured', async () => {
  const sails = createSails()

  await defineSailsContentHook(sails).initialize()

  assert.deepEqual(pluginNames(sails), ['sails:content'])
  assert.deepEqual(sails.warnings, [])
})

test('keeps the Rsbuild plugins that are already configured', async () => {
  const sails = createSails({ build: { plugins: [{ name: 'vue' }] } })

  await defineSailsContentHook(sails).initialize()

  assert.deepEqual(pluginNames(sails), ['vue', 'sails:content'])
})

test('does nothing when Shipwright is not building', async () => {
  const sails = createSails({ build: false })

  await defineSailsContentHook(sails).initialize()

  assert.equal(sails.config.shipwright.build, false)
})
