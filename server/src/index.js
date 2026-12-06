import app from './app.js';
import { PORT } from './config/env.js';

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
