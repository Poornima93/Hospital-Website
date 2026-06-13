import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import apiRouter from './server/routes';

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

// Mount separated dynamic API sub-router under /api
app.use('/api', apiRouter);

// ============================================================================
// DEVELOPMENT/PRODUCTION ASSETS HOOK-UP (VITE MIDDLEWARE)
// ============================================================================
async function bootstrap() {
  if (process.env.NODE_ENV !== "production") {
    // Development Mode with Vite Middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Mounted Vite middleware (Development Mode)");
  } else {
    // Production Mode serving compiled static assets
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log(`Serving static files from ${distPath} (Production Mode)`);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Hopewell Hospital Portal running on http://localhost:${PORT}`);
  });
}

bootstrap();
