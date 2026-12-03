import 'dotenv/config';
import { createApp, type Origin } from './app';
import { DEV_LAN_ORIGIN } from './origins';

const port = Number(process.env.PORT ?? 4000);
const isProd = process.env.NODE_ENV === 'production';

const configured = (process.env.WEB_ORIGIN ?? '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

// In dev, also accept the web dev server on any private LAN address so the phone works without config.
const webOrigins: Origin[] = isProd ? configured : [...configured, DEV_LAN_ORIGIN];

createApp({ webOrigins }).listen(port, '0.0.0.0', () => {
  console.log(`API listening on http://localhost:${port}`);
  console.log(`CORS allowed origins: ${webOrigins.map(String).join(', ')}`);
});
