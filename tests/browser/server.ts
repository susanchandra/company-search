import { preview } from 'vite';
import { PORT } from './port.ts';

/** Serves the built page while the browser tests run. */
export default async function setup() {
  const server = await preview({ preview: { port: PORT, strictPort: true } });
  return () => server.close();
}
