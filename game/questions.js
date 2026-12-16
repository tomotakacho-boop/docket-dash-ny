/* Synchronous classic-script bootstrap; modules must finish before items.js and game.js. */
(() => {
  const files = ['core.js','civpro.js','evidence.js','conlaw.js','contracts.js','crim.js','property.js','torts.js','ny.js','loader.js'];
  if (typeof document === 'undefined' && typeof require === 'function') {
    globalThis.window = globalThis.window || {};
    files.forEach(file => require('./q/' + file));
    return;
  }
  if (typeof document === 'undefined' || !document.currentScript) return;
  const base = new URL('q/', document.currentScript.src);
  document.write(files.map(file => '<script src="' + new URL(file, base).href + '"><\/script>').join(''));
})();
