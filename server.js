import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 8080;
const ROOT_DIR = __dirname;
const PUBLIC_DIR = path.join(__dirname, 'public');

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.ttf': 'font/ttf',
    '.eot': 'application/vnd.ms-fontobject',
    '.webp': 'image/webp',
    '.xml': 'application/xml; charset=utf-8',
    '.txt': 'text/plain; charset=utf-8'
};

function resolveFilePath(reqUrl) {
    let url = reqUrl.split('?')[0].split('#')[0];
    try {
        url = decodeURIComponent(url);
    } catch (e) {}

    const searchPaths = [
        path.join(PUBLIC_DIR, url),
        path.join(ROOT_DIR, url)
    ];

    for (const fileCandidate of searchPaths) {
        if (fs.existsSync(fileCandidate)) {
            const stat = fs.statSync(fileCandidate);
            if (stat.isFile()) return fileCandidate;
            if (stat.isDirectory()) {
                const indexPath = path.join(fileCandidate, 'index.html');
                if (fs.existsSync(indexPath) && fs.statSync(indexPath).isFile()) {
                    return indexPath;
                }
            }
        }
    }

    // Try with .html extension
    if (!path.extname(url)) {
        for (const fileCandidate of searchPaths) {
            const htmlCandidate = fileCandidate + '.html';
            if (fs.existsSync(htmlCandidate) && fs.statSync(htmlCandidate).isFile()) {
                return htmlCandidate;
            }
        }
    }

    // Fallback between webp and jpg/png
    const ext = path.extname(url).toLowerCase();
    if (ext === '.webp') {
        const fallbacks = ['.jpg', '.jpeg', '.png'];
        for (const altExt of fallbacks) {
            for (const basePath of searchPaths) {
                const altPath = basePath.slice(0, -ext.length) + altExt;
                if (fs.existsSync(altPath) && fs.statSync(altPath).isFile()) {
                    return altPath;
                }
            }
        }
    } else if (['.jpg', '.jpeg', '.png'].includes(ext)) {
        for (const basePath of searchPaths) {
            const altPath = basePath.slice(0, -ext.length) + '.webp';
            if (fs.existsSync(altPath) && fs.statSync(altPath).isFile()) {
                return altPath;
            }
        }
    }

    return null;
}

const server = http.createServer((req, res) => {
    const filePath = resolveFilePath(req.url);

    if (!filePath) {
        console.warn(`[404 NOT FOUND] ${req.url}`);
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end('<h1>404 Not Found</h1><p>A página ou arquivo solicitado não foi encontrado.</p>');
        return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, {
        'Content-Type': contentType,
        'Access-Control-Allow-Origin': '*'
    });

    const readStream = fs.createReadStream(filePath);
    readStream.pipe(res);
});

server.listen(PORT, () => {
    console.log(`\n==================================================`);
    console.log(`  Servidor Local Estático Ativo!`);
    console.log(`  Acesse o site em: http://localhost:${PORT}/`);
    console.log(`==================================================\n`);
});
