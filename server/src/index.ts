import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { spawn } from 'child_process';
import { setupSocketHandlers } from './socketHandler.js';
import { roomManager } from './roomManager.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 3001;

// Ensure uploads folder exists
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Middleware
app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true
  })
);
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Static uploads directory
app.use('/uploads', express.static(uploadsDir));

// Multer storage for photos
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.png';
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `photo-${uniqueSuffix}${ext}`);
  }
});

const fileFilter = (
  _req: any,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only image files (JPEG, PNG, WebP, GIF, SVG) are allowed!'));
  }
};

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter
});

// REST Endpoints
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'CoupleFlix Backend',
    timestamp: Date.now()
  });
});

app.get('/api/room/:code', (req, res) => {
  const room = roomManager.getRoom(req.params.code);
  if (!room) {
    return res.status(404).json({ exists: false, message: 'Room not found' });
  }

  const isFull = !!(room.participants.user1 && room.participants.user2);
  return res.json({
    exists: true,
    code: room.code,
    isFull,
    createdAt: room.createdAt
  });
});

app.post('/api/upload', upload.single('photo'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No file provided' });
    }

    const host = req.get('host') || `localhost:${PORT}`;
    const protocol = req.protocol;
    const fileUrl = `${protocol}://${host}/uploads/${req.file.filename}`;

    res.json({
      success: true,
      url: fileUrl,
      filename: req.file.filename,
      size: req.file.size
    });
  } catch (err: any) {
    console.error('[Upload Error]', err);
    res.status(500).json({ success: false, error: 'File upload failed' });
  }
});

// Reverse Proxy for embedding movie sites securely
app.get('/api/proxy', (req, res) => {
  const targetUrl = req.query.url as string;
  if (!targetUrl) {
    return res.status(400).send('Missing url query parameter');
  }

  let formattedUrl = targetUrl.trim();
  if (!/^https?:\/\//i.test(formattedUrl)) {
    formattedUrl = `https://${formattedUrl}`;
  }

  try {
    const parsed = new URL(formattedUrl);
    const origin = parsed.origin;

    const curl = spawn('curl.exe', [
      '-k',
      '-s',
      '-L',
      '--tlsv1.2',
      '-A',
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
      formattedUrl
    ]);

    const chunks: Buffer[] = [];
    curl.stdout.on('data', (d) => chunks.push(d));

    curl.on('close', (code) => {
      if (code !== 0 || chunks.length === 0) {
        return res.redirect(formattedUrl);
      }

      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.removeHeader('X-Frame-Options');
      res.removeHeader('Content-Security-Policy');

      let html = Buffer.concat(chunks).toString('utf-8');

      // 1. Comprehensive AdBlock & Cinema Theater Mode Styles
      const adBlockCss = `
        <style id="coupleflix-adblock-styles">
          /* Complete elimination of ads, banners, popups, and intrusive overlays */
          [class*="ad-"]:not(.artplayer-app *), [id*="ad-"]:not(.artplayer-app *),
          [class*="ads-"]:not(.artplayer-app *), [id*="ads-"]:not(.artplayer-app *),
          [class*="banner"]:not(.artplayer-app *), [id*="banner"]:not(.artplayer-app *),
          [class*="sponsor"]:not(.artplayer-app *),
          a[href*="t6sorf"], a[href*="gamixo"], a[href*="cuclc"],
          iframe[src*="gamixo"],
          div[class*="mask"]:not(.artplayer-app *),
          div[style*="z-index: 2147483647"]:not(.artplayer-app *),
          div[style*="position: fixed"][style*="bottom: 0"]:not(.artplayer-app *),
          div[style*="position: fixed"][style*="bottom:0"]:not(.artplayer-app *),
          div[style*="position:fixed"][style*="bottom"]:not(.artplayer-app *),
          div[style*="opacity: 0"][style*="z-index"]:not(.artplayer-app *),
          [class*="chat-float"], [class*="claim-mask"], [class*="claim-modal"],
          [class*="pwa-box"], [class*="download-app"] {
            display: none !important;
            visibility: hidden !important;
            pointer-events: none !important;
            height: 0 !important;
            width: 0 !important;
            opacity: 0 !important;
          }

          /* Cinema Theater Mode: Maximize Movie & Hide Side Panels */
          body.coupleflix-theater aside,
          body.coupleflix-theater [class*="sidebar"],
          body.coupleflix-theater [class*="side-panel"],
          body.coupleflix-theater [class*="side_panel"],
          body.coupleflix-theater [class*="recommend"],
          body.coupleflix-theater [class*="more-like"],
          body.coupleflix-theater [class*="MoreLike"],
          body.coupleflix-theater [class*="more_like"],
          body.coupleflix-theater [class*="resources"],
          body.coupleflix-theater [class*="resource-box"],
          body.coupleflix-theater [class*="format-box"],
          body.coupleflix-theater [class*="right-box"],
          body.coupleflix-theater [class*="right_box"],
          body.coupleflix-theater [class*="right-panel"],
          body.coupleflix-theater header,
          body.coupleflix-theater nav,
          body.coupleflix-theater [class*="header"],
          body.coupleflix-theater [class*="nav-"] {
            display: none !important;
            visibility: hidden !important;
            width: 0 !important;
            height: 0 !important;
            pointer-events: none !important;
          }

          /* Maximize player to 100% full view when in Cinema Theater Mode */
          body.coupleflix-theater {
            margin: 0 !important;
            padding: 0 !important;
            overflow: hidden !important;
            background: #000 !important;
            width: 100vw !important;
            height: 100vh !important;
          }

          body.coupleflix-theater .artplayer-app,
          body.coupleflix-theater .art-video-player,
          body.coupleflix-theater [class*="play-box"],
          body.coupleflix-theater [class*="player-box"],
          body.coupleflix-theater [class*="video-wrap"],
          body.coupleflix-theater [class*="video-box"] {
            position: fixed !important;
            top: 0 !important;
            left: 0 !important;
            right: 0 !important;
            bottom: 0 !important;
            width: 100vw !important;
            height: 100vh !important;
            max-width: 100vw !important;
            max-height: 100vh !important;
            z-index: 99999 !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #000 !important;
          }

          body.coupleflix-theater video {
            width: 100% !important;
            height: 100% !important;
            object-fit: contain !important;
          }

          /* Floating Theater Mode & Sidebar Toggle Button inside player */
          #coupleflix-theater-control-badge {
            position: fixed;
            top: 12px;
            right: 14px;
            z-index: 2147483647;
            background: rgba(225, 29, 72, 0.88);
            backdrop-filter: blur(10px);
            color: #fff;
            border: 1.5px solid rgba(254, 205, 211, 0.7);
            border-radius: 9999px;
            padding: 6px 14px;
            font-size: 12px;
            font-weight: 700;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            cursor: pointer;
            box-shadow: 0 4px 18px rgba(0, 0, 0, 0.55);
            display: inline-flex;
            align-items: center;
            gap: 6px;
            transition: all 0.2s ease;
            user-select: none;
          }
          #coupleflix-theater-control-badge:hover {
            background: #f43f5e;
            transform: scale(1.04);
            box-shadow: 0 0 20px rgba(244, 63, 94, 0.7);
          }
        </style>
      `;

      // 2. Comprehensive AdBlock & Expand Synchronization Script
      const adBlockScript = `
        <script id="coupleflix-adblock-script">
          (function() {
            // Auto-enable Theater Mode on video play pages
            var isVideoPage = window.location.href.includes('videoPlayPage') ||
                               window.location.href.includes('movies') ||
                               window.location.href.includes('tv') ||
                               window.location.href.includes('watch');

            if (isVideoPage) {
              document.documentElement.classList.add('coupleflix-theater');
              if (document.body) document.body.classList.add('coupleflix-theater');
            }

            // Create floating Theater / Sidebar toggle button
            function createTheaterControl() {
              if (document.getElementById('coupleflix-theater-control-badge')) return;
              if (!document.body) return;

              var btn = document.createElement('div');
              btn.id = 'coupleflix-theater-control-badge';
              btn.title = 'Toggle Cinema Theater Mode (Hides side panels and ads)';
              updateBtnText(btn);

              btn.addEventListener('click', function(e) {
                e.stopPropagation();
                var isTheater = document.body.classList.toggle('coupleflix-theater');
                updateBtnText(btn);
              });

              document.body.appendChild(btn);
            }

            function updateBtnText(btn) {
              var isTheater = document.body && document.body.classList.contains('coupleflix-theater');
              btn.innerHTML = isTheater 
                ? '🎬 Cinema Theater Mode: Active 💕 <span style="opacity:0.8;font-size:11px;">(Click to view side panel)</span>'
                : '📺 Side Panel Open <span style="opacity:0.8;font-size:11px;">(Click to Maximize Movie)</span>';
            }

            // Listen for postMessage commands from CoupleFlix parent window
            window.addEventListener('message', function(event) {
              if (!event.data) return;
              if (event.data.type === 'COUPLEFLIX_TOGGLE_THEATER') {
                if (event.data.enabled) {
                  document.body.classList.add('coupleflix-theater');
                } else {
                  document.body.classList.remove('coupleflix-theater');
                }
                var btn = document.getElementById('coupleflix-theater-control-badge');
                if (btn) updateBtnText(btn);
              }
            });

            // Block all popups completely
            window.open = function() {
              console.log('[CoupleFlix] Ad popup prevented');
              return { focus: function(){}, close: function(){}, closed: true };
            };

            // Intercept and handle clicks: Expand button inside player & ad blocking
            document.addEventListener('click', function(e) {
              var target = e.target;
              if (!target) return;

              // Check if user clicked ArtPlayer fullscreen or expand controls
              var fsControl = target.closest(
                '.art-control-fullscreen, .art-control-fullscreenWeb, [class*="fullscreen"], [aria-label*="fullscreen"], [title*="fullscreen"]'
              );
              var text = (target.innerText || '').trim();
              if (fsControl || text === 'Fullscreen' || text === 'Full Screen') {
                console.log('[CoupleFlix] Movie fullscreen requested from inside player');
                // Ensure Theater Mode is active inside iframe
                if (document.body) document.body.classList.add('coupleflix-theater');
                var btn = document.getElementById('coupleflix-theater-control-badge');
                if (btn) updateBtnText(btn);

                // Notify parent CoupleFlix window to toggle native fullscreen
                try {
                  window.parent.postMessage({ type: 'COUPLEFLIX_REQUEST_FULLSCREEN' }, '*');
                } catch (_) {}
                return;
              }

              // Intercept ad links
              var isAd = false;
              var current = target;
              while (current && current !== document.body) {
                if (current.tagName === 'A') {
                  var href = current.getAttribute('href') || '';
                  if (
                    href.includes('t6sorf') ||
                    href.includes('cuclc') ||
                    href.includes('gamixo') ||
                    href.includes('game') ||
                    (href.startsWith('http') && !href.includes('movieboxhd') && !href.includes('aoneroom') && !href.includes('localhost'))
                  ) {
                    isAd = true;
                    break;
                  }
                }
                var t = (current.innerText || '').trim();
                if (t === 'AD' || current.getAttribute('aria-label') === 'advertisement') {
                  isAd = true;
                  break;
                }
                current = current.parentElement;
              }

              if (isAd) {
                console.log('[CoupleFlix] Blocked ad click');
                e.preventDefault();
                e.stopPropagation();
                e.stopImmediatePropagation();
                if (current && current.remove) {
                  current.remove();
                }
                return false;
              }
            }, true);

            // Dynamically eliminate ad containers and interstitial game overlays
            function purgeAds() {
              createTheaterControl();
              if (isVideoPage && document.body && !document.body.classList.contains('coupleflix-theater')) {
                // Keep theater mode by default
              }

              var allDivs = document.querySelectorAll('div, a, iframe');
              for (var i = 0; i < allDivs.length; i++) {
                var el = allDivs[i];
                if (el.closest('.artplayer-app')) continue;

                var text = el.innerText || '';
                if (
                  text.includes('300+GAME') ||
                  text.includes('PLAY NOW') ||
                  text.includes('GAMIXO') ||
                  text.includes('DOWNLOAD MOVIEBOX FREE') ||
                  text.includes('THIS IS NOT JUST A COMIC') ||
                  text.includes('Saudi Arabia vs Thailand')
                ) {
                  var container = el.closest('div[style*="z-index"]') || el.parentElement || el;
                  container.remove();
                }

                var href = el.getAttribute('href') || '';
                if (href.includes('t6sorf') || href.includes('gamixo') || href.includes('cuclc')) {
                  el.remove();
                }
              }
            }

            window.addEventListener('DOMContentLoaded', purgeAds);
            setInterval(purgeAds, 500);

            var observer = new MutationObserver(function() {
              purgeAds();
            });
            if (document.documentElement) {
              observer.observe(document.documentElement, { childList: true, subtree: true });
            }
          })();
        </script>
      `;

      // 3. Neutralize top navigation framebusting and target="_top"
      html = html.replace(/window\.top\.location/g, 'window.self.location');
      html = html.replace(/top\.location/g, 'window.self.location');
      html = html.replace(/window\.top/g, 'window.self');
      html = html.replace(/window\.parent\.location/g, 'window.self.location');
      html = html.replace(/target\s*=\s*["']_top["']/gi, 'target="_self"');
      html = html.replace(/target\s*=\s*["']_parent["']/gi, 'target="_self"');

      // 4. Inject base tag, adBlockCss, and adBlockScript
      const headInjection = `<base href="${origin}/">${adBlockCss}${adBlockScript}`;
      if (html.includes('<head>')) {
        html = html.replace('<head>', `<head>${headInjection}`);
      } else if (html.includes('<head ')) {
        html = html.replace(/<head[^>]*>/, `$&${headInjection}`);
      } else {
        html = headInjection + html;
      }

      res.send(html);
    });

    curl.on('error', () => {
      res.redirect(formattedUrl);
    });
  } catch (err) {
    res.redirect(formattedUrl);
  }
});

// Serve client public assets and build
const clientPublicDir = path.join(__dirname, '..', '..', 'client', 'public');
if (fs.existsSync(clientPublicDir)) {
  app.use(express.static(clientPublicDir));
}

const clientDistDir = path.join(__dirname, '..', '..', 'client', 'dist');
if (fs.existsSync(clientDistDir)) {
  app.use(express.static(clientDistDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads') || req.path.startsWith('/stickers')) {
      return next();
    }
    res.sendFile(path.join(clientDistDir, 'index.html'));
  });
}

// Socket.IO Setup
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  },
  pingTimeout: 30000,
  pingInterval: 10000
});

setupSocketHandlers(io);

server.listen(PORT, () => {
  console.log(`✨ CoupleFlix Server running at http://localhost:${PORT}`);
});
