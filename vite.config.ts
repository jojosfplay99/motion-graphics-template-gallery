import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const WORKFLOW_ROOT = path.resolve(__dirname, '..');
const GALLERY_ROOT = __dirname;
const SAVED_TEMPLATES_PATH = path.join(GALLERY_ROOT, 'saved-templates.json');

const RESOLUTION_SCALES: Record<string, { label: string; scale: number; width: number; height: number }> = {
  '720p': { label: '720p', scale: 1, width: 1280, height: 720 },
  '1080p': { label: '1080p', scale: 1.5, width: 1920, height: 1080 },
  '1440p': { label: '1440p', scale: 2, width: 2560, height: 1440 },
  '4k': { label: '4k', scale: 3, width: 3840, height: 2160 },
};

function contentTypeFor(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.mp4') return 'video/mp4';
  if (ext === '.webm') return 'video/webm';
  if (ext === '.mov') return 'video/quicktime';
  if (ext === '.png') return 'image/png';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.svg') return 'image/svg+xml';
  if (ext === '.json') return 'application/json';
  return 'application/octet-stream';
}

/**
 * Local-only dev middleware:
 * 1. Streams ../03_assets/ and ../output/ with HTTP Range support for live <Video/> scrubbing.
 * 2. POST /__render renders the selected Remotion composition locally at the chosen resolution
 *    (720p / 1080p / 1440p / 4K) and format (webm alpha / mov prores 4444 / mp4) and streams
 *    the file back as a browser download.
 */
function localWorkflowMediaPlugin(): Plugin {
  return {
    name: 'local-workflow-media',
    configureServer(server) {
      server.middlewares.use('/__workflow', (req, res, next) => {
        try {
          const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
          const rel = urlPath.replace(/^\/+/, '');
          if (!rel.startsWith('03_assets/') && !rel.startsWith('output/')) {
            res.statusCode = 403;
            res.end('Forbidden');
            return;
          }
          const abs = path.resolve(WORKFLOW_ROOT, rel);
          if (!abs.startsWith(WORKFLOW_ROOT) || !fs.existsSync(abs) || !fs.statSync(abs).isFile()) {
            res.statusCode = 404;
            res.end('Not found');
            return;
          }

          const stat = fs.statSync(abs);
          const mime = contentTypeFor(abs);
          const range = req.headers.range;

          if (range) {
            const match = range.match(/bytes=(\d+)-(\d*)/);
            if (!match) {
              res.statusCode = 416;
              res.end();
              return;
            }
            const start = parseInt(match[1], 10);
            const end = match[2] ? parseInt(match[2], 10) : stat.size - 1;
            const chunkSize = end - start + 1;
            res.statusCode = 206;
            res.setHeader('Content-Range', `bytes ${start}-${end}/${stat.size}`);
            res.setHeader('Accept-Ranges', 'bytes');
            res.setHeader('Content-Length', chunkSize);
            res.setHeader('Content-Type', mime);
            fs.createReadStream(abs, { start, end }).pipe(res);
          } else {
            res.statusCode = 200;
            res.setHeader('Content-Length', stat.size);
            res.setHeader('Accept-Ranges', 'bytes');
            res.setHeader('Content-Type', mime);
            fs.createReadStream(abs).pipe(res);
          }
        } catch {
          next();
        }
      });

      server.middlewares.use('/__workflow-status', (req, res, next) => {
        if (req.method !== 'GET') {
          next();
          return;
        }
        const mergedCleanPath = path.resolve(WORKFLOW_ROOT, 'output/merged_clean.mp4');
        const exists =
          mergedCleanPath.startsWith(WORKFLOW_ROOT) &&
          fs.existsSync(mergedCleanPath) &&
          fs.statSync(mergedCleanPath).isFile();
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ mergedClean: exists, localRender: true }));
      });

      server.middlewares.use('/__saved', (req, res, next) => {
        if (req.method === 'GET') {
          try {
            const raw = fs.existsSync(SAVED_TEMPLATES_PATH)
              ? fs.readFileSync(SAVED_TEMPLATES_PATH, 'utf8')
              : '{}';
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(raw);
          } catch (err: any) {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: err?.message || 'Read failed' }));
          }
          return;
        }
        if (req.method === 'POST') {
          let body = '';
          req.on('data', (chunk) => {
            body += chunk.toString();
          });
          req.on('end', () => {
            try {
              const payload = JSON.parse(body || '{}') as {
                templateId?: string;
                props?: Record<string, unknown> | null;
              };
              const id = String(payload.templateId || '').trim();
              if (!id) {
                res.statusCode = 400;
                res.end(JSON.stringify({ error: 'Missing templateId' }));
                return;
              }
              const existing = fs.existsSync(SAVED_TEMPLATES_PATH)
                ? JSON.parse(fs.readFileSync(SAVED_TEMPLATES_PATH, 'utf8'))
                : {};
              if (payload.props === null) {
                delete existing[id];
              } else {
                existing[id] = {
                  savedAt: new Date().toISOString(),
                  props: payload.props,
                };
              }
              fs.writeFileSync(SAVED_TEMPLATES_PATH, JSON.stringify(existing, null, 2), 'utf8');
              res.statusCode = 200;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify(existing));
            } catch (err: any) {
              res.statusCode = 500;
              res.end(JSON.stringify({ error: err?.message || 'Save failed' }));
            }
          });
          return;
        }
        next();
      });

      server.middlewares.use('/__render', (req, res, next) => {
        if (req.method !== 'POST') {
          next();
          return;
        }
        let body = '';
        req.on('data', (chunk) => {
          body += chunk.toString();
        });
        req.on('end', () => {
          try {
            const payload = JSON.parse(body || '{}') as {
              compositionId?: string;
              templateId?: string;
              props?: Record<string, unknown>;
              resolution?: string;
              format?: 'webm' | 'mov' | 'mp4';
            };
            const compositionId = String(payload.compositionId || '').replace(/[^a-zA-Z0-9_-]/g, '');
            const templateId = String(payload.templateId || compositionId || 'template').replace(/[^a-zA-Z0-9_-]/g, '');
            if (!compositionId) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: 'Missing compositionId' }));
              return;
            }

            const resSpec = RESOLUTION_SCALES[payload.resolution || '1080p'] ?? RESOLUTION_SCALES['1080p'];
            const format = payload.format === 'mov' || payload.format === 'mp4' ? payload.format : 'webm';
            const stamp = Date.now();
            const tmpProps = path.join(os.tmpdir(), `remotion_props_${stamp}.json`);
            const tmpOut = path.join(os.tmpdir(), `${templateId}_${resSpec.width}x${resSpec.height}_${stamp}.${format}`);

            fs.writeFileSync(tmpProps, JSON.stringify(payload.props || {}, null, 2), 'utf8');

            const remotionCli = path.join(GALLERY_ROOT, 'node_modules', '@remotion', 'cli', 'remotion-cli.js');
            const remotionArgs = [
              remotionCli,
              'render',
              'src/compositions/RemotionRoot.tsx',
              compositionId,
              tmpOut,
              `--props=${tmpProps}`,
              `--scale=${resSpec.scale}`,
              '--concurrency=2',
            ];

            if (format === 'webm') {
              remotionArgs.push('--codec=vp9', '--image-format=png', '--pixel-format=yuva420p');
            } else if (format === 'mov') {
              remotionArgs.push(
                '--codec=prores',
                '--prores-profile=4444',
                '--image-format=png',
                '--pixel-format=yuva444p10le'
              );
            } else {
              remotionArgs.push('--codec=h264');
            }

            const child = spawn(process.execPath, remotionArgs, {
              cwd: GALLERY_ROOT,
              shell: false,
              stdio: ['ignore', 'pipe', 'pipe'],
            });

            let outputBuf = '';
            const appendOutput = (d: Buffer) => {
              outputBuf += d.toString();
              if (outputBuf.length > 8000) {
                outputBuf = outputBuf.slice(-8000);
              }
            };
            child.stdout?.on('data', appendOutput);
            child.stderr?.on('data', appendOutput);

            let finished = false;
            const cleanup = () => {
              try {
                if (fs.existsSync(tmpProps)) fs.unlinkSync(tmpProps);
              } catch {}
              try {
                if (fs.existsSync(tmpOut)) fs.unlinkSync(tmpOut);
              } catch {}
            };

            res.on('close', () => {
              if (!finished && !res.writableEnded) {
                finished = true;
                try {
                  child.kill('SIGTERM');
                } catch {}
                cleanup();
              }
            });

            child.on('error', (err) => {
              if (finished || res.writableEnded) return;
              finished = true;
              cleanup();
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: `Failed to start Remotion render: ${err.message}` }));
            });

            child.on('close', (code) => {
              if (finished || res.writableEnded) return;
              finished = true;
              if (code !== 0 || !fs.existsSync(tmpOut)) {
                cleanup();
                res.statusCode = 500;
                res.setHeader('Content-Type', 'application/json');
                res.end(
                  JSON.stringify({
                    error: `Render failed (exit ${code}). ${outputBuf.trim().slice(-500)}`,
                  })
                );
                return;
              }

              const stat = fs.statSync(tmpOut);
              const downloadName = `${templateId}_${resSpec.width}x${resSpec.height}.${format}`;
              res.statusCode = 200;
              res.setHeader('Content-Type', contentTypeFor(tmpOut));
              res.setHeader('Content-Length', stat.size);
              res.setHeader('Content-Disposition', `attachment; filename="${downloadName}"`);

              const stream = fs.createReadStream(tmpOut);
              stream.on('close', cleanup);
              stream.on('error', cleanup);
              stream.pipe(res);
            });
          } catch (err: any) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: err?.message || 'Render request failed' }));
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), localWorkflowMediaPlugin()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
    allowedHosts: true,
  },
});
