import { initScale } from './ui/scale.js';
import { initState, app } from './state.js';
import { initNav } from './ui/nav.js';
import { initHome, toast } from './ui/screens.js';

initScale();
await initState();
initHome();
initNav();
if (app.store.notice) toast(app.store.notice);
