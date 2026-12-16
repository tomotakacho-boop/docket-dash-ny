/* Synchronous classic-script bootstrap; modules must finish before items.js and game.js. */
(() => {
  if (typeof document === 'undefined' || !document.currentScript) return;
  const base = new URL('q/', document.currentScript.src);
  const files = ['core.js','civpro.js','evidence.js','conlaw.js','contracts.js','crim.js','property.js','torts.js','ny.js','loader.js'];
  document.write(files.map(file => '<script src="' + new URL(file, base).href + '"><\/script>').join(''));
})();
