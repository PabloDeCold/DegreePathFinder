import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import * as fs from "fs";
import * as path from "path";

const app = express();

// Completely disable Express ETag generation to prevent 304 responses
app.set('etag', false);

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Disable ETag generation for API routes to prevent 304 responses with JSON bodies
app.use('/api', (req, res, next) => {
  res.set({
    'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
    'Pragma': 'no-cache',
    'Expires': '0',
    'Surrogate-Control': 'no-store'
  });
  next();
});

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  const server = await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  
  // Check if we should run in production mode
  // In Replit deployments, NODE_ENV might not be set to "production"
  // So we check for multiple indicators of production environment
  const hasDistFolder = await fs.promises.access(path.resolve(import.meta.dirname, "public"))
    .then(() => true)
    .catch(() => false);
  
  const isProduction = process.env.NODE_ENV === "production" 
    || process.env.REPLIT_DEPLOYMENT === "1"
    || process.env.REPLIT_PROD === "1"
    || hasDistFolder;
  
  log(`Environment detection - NODE_ENV: ${process.env.NODE_ENV}, hasDistFolder: ${hasDistFolder}, REPLIT_DEPLOYMENT: ${process.env.REPLIT_DEPLOYMENT}, isProduction: ${isProduction}`);
  
  if (!isProduction) {
    log("Starting in development mode with Vite middleware");
    await setupVite(app, server);
  } else {
    log("Starting in production mode with static file serving");
    serveStatic(app);
  }

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || '5000', 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, () => {
    log(`serving on port ${port}`);
  });
})();
