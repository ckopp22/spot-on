// game.html entry: picks the mode from ?mode= (solo by default).
const mode = new URLSearchParams(location.search).get('mode');
const modules = { survivor: './survivor.js', versus: './versus.js' };
await import(modules[mode] ?? './solo.js');
