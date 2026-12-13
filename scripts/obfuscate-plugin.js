import JavaScriptObfuscator from 'javascript-obfuscator'

/**
 * Obfuscates ONLY first-party code (src/**) in production builds.
 * Vendor code is left alone to keep bundles fast. Options are chosen for low runtime cost:
 * no control-flow flattening / dead code / self-defending (they hurt perf or break minifiers).
 */
export default function obfuscate() {
  return {
    name: 'portfolio-obfuscate',
    apply: 'build',
    enforce: 'post',
    transform(code, id) {
      if (!/[\\/]src[\\/].*\.(jsx?|tsx?)$/.test(id) || id.includes('node_modules')) return null
      const out = JavaScriptObfuscator.obfuscate(code, {
        target: 'browser',
        compact: true,
        identifierNamesGenerator: 'hexadecimal',
        renameGlobals: false,
        renameProperties: false, // would break React props / DOM / GSAP targets
        ignoreImports: true, // preserve static & dynamic import specifiers for bundler chunking
        stringArray: true,
        stringArrayThreshold: 0.85,
        stringArrayEncoding: ['base64'],
        stringArrayWrappersCount: 1,
        splitStrings: false,
        transformObjectKeys: false,
        controlFlowFlattening: false,
        deadCodeInjection: false,
        selfDefending: false,
        debugProtection: false,
        disableConsoleOutput: true,
        unicodeEscapeSequence: false,
        sourceMap: false,
      })
      return { code: out.getObfuscatedCode(), map: null }
    },
  }
}
