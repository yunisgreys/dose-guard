import { fair } from './engines/models.js';
self.onmessage = (e) => { self.postMessage({ key: e.data.key, result: fair(...e.data.args) }); };
