import { after, before } from 'node:test';
import { seedCategories, startApp } from '../src/engine/tests/harness';
import { submitFlow } from '../src/engine/tests/submitFlow';

let app: Awaited<ReturnType<typeof startApp>>;
before(async () => { seedCategories(); app = await startApp('src/server/index.ts'); });
after(() => app.close());

submitFlow(() => ({ url: app.url, submit: '/api/sadewa', drafts: '/api/drafts', headers: {} }));
