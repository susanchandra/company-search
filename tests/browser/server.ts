import { preview } from 'vite';
import { FOLDER, PORT } from './port.ts';

/** Serves the built page in /company-search/, the same folder as on GitHub Pages. */
export default async function setup() {
  const server = await preview({ base: FOLDER, preview: { port: PORT, strictPort: true } });
  return () => server.close();
}
