// game.html entry: picks the mode from ?mode= (solo by default).
const mode = new URLSearchParams(location.search).get('mode');
await import(mode === 'survivor' ? './survivor.js' : './solo.js');
