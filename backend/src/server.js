import app from './app.js';
import { env } from './config/env.js';

app.listen(env.port, () => {
  console.log(`SmartGov AI backend listening on http://localhost:${env.port}/api/v1`);
});
