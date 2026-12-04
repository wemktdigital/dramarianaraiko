const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const readline = require('readline');

function ensureDirSync(dirPath) {
    if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
    }
}

async function fetchWithRetry(url, options = {}, retries = 3, timeoutMs = 15000) {
    for (let i = 0; i < retries; i++) {
        try {
            const controller = new AbortController();
            const id = setTimeout(() => controller.abort(), timeoutMs);
            const res = await fetch(url, {
                ...options,
                signal: controller.signal,
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/128.0.0.0 Safari/537.36',
                    'Accept': '*/*',
                    'Accept-Language': 'pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7',
                    ...(options.headers || {})
                }
            });
            clearTimeout(id);
            if (res.status === 200) return res;
            if (res.status === 503 || res.status === 429) {
                await new Promise(r => setTimeout(r, 1000 * (i + 1) * 2));
            }
        } catch (e) {
            if (i === retries - 1) return null;
            await new Promise(r => setTimeout(r, 1000 * (i + 1)));
        }
    }
    return null;
}

function getPageRelativePath(pageUrl, baseUrl) {
    try {
        const u = new URL(pageUrl, baseUrl);
        let pathname = u.pathname;
        if (pathname === '/' || pathname === '') return 'index.html';
        if (pathname.endsWith('/')) pathname = pathname.slice(0, -1);
        if (pathname.startsWith('/')) pathname = pathname.slice(1);
        if (pathname.endsWith('.html')) return pathname;
        return path.join(pathname, 'index.html');
    } catch (e) {
        return 'index.html';
    }
}

function cleanHtml(html, domain) {
    const escapedDomain = domain.replace(/\./g, '\\.');
    const regex = new RegExp(`https?:\\/\\/(?:www\\.)?${escapedDomain}(?:\\/|$)`, 'gi');
    let cleaned = html.replace(regex, '/');
    cleaned = cleaned.replace(/<meta name="generator" content="WordPress[^>]*>/gi, '');
    cleaned = cleaned.replace(/<link rel=["']pingback["'][^>]*>/gi, '');
    cleaned = cleaned.replace(/<link rel=["']EditURI["'][^>]*>/gi, '');
    cleaned = cleaned.replace(/<link rel=["']wlwmanifest["'][^>]*>/gi, '');
    cleaned = cleaned.replace(/<link[^>]+type=["']application\/rss\+xml["'][^>]*>/gi, '');

    // Remove WordPress Emoji scripts and styles
    cleaned = cleaned.replace(/<script[^>]*>\s*window\._wpemojiSettings[\s\S]*?<\/script>/gi, '');
    cleaned = cleaned.replace(/<style[^>]*id=["']wp-emoji-styles-inline-css["'][^>]*>[\s\S]*?<\/style>/gi, '');

    return cleaned;
}

function extractAssetUrls(html) {
    const assets = new Set();
    for (const m of html.matchAll(/href=["']([^"']+\.css(?:\?[^"']*)?)["']/gi)) assets.add(m[1]);
    for (const m of html.matchAll(/src=["']([^"']+\.js(?:\?[^"']*)?)["']/gi)) assets.add(m[1]);
    for (const m of html.matchAll(/(?:src|href|poster)=["']([^"']+\.(?:png|jpg|jpeg|webp|svg|gif|ico|avif|mp4|webm|woff|woff2|ttf|eot)(?:\?[^"']*)?)["']/gi)) assets.add(m[1]);
    for (const m of html.matchAll(/srcset=["']([^"']+)["']/gi)) {
        const parts = m[1].split(',');
        for (const part of parts) {
            const trimmed = part.trim().split(/\s+/)[0];
            if (trimmed) assets.add(trimmed);
        }
    }
    for (const m of html.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)) {
        const u = m[1].trim();
        if (!u.startsWith('data:')) assets.add(u);
    }
    return Array.from(assets);
}

async function discoverDomain(targetDir) {
    const files = fs.readdirSync(targetDir);
    const dbFile = files.find(f => f.endsWith('-db.gz'));
    if (dbFile) {
        try {
            const stream = fs.createReadStream(path.join(targetDir, dbFile)).pipe(zlib.createGunzip());
            const rl = readline.createInterface({ input: stream });
            for await (const line of rl) {
                if (line.includes("'siteurl'") || line.includes("'home'")) {
                    const match = line.match(/https?:\/\/([a-z0-9.-]+)/i);
                    if (match && !match[1].includes('localhost')) {
                        return match[1].replace(/^www\./, '');
                    }
                }
            }
        } catch(e) {}
    }
    return '';
}

async function exportSite(targetDir = process.cwd(), customDomain = '') {
    const domain = customDomain || (await discoverDomain(targetDir));
    if (!domain) {
        console.error('Erro: Domínio não detectado. Especifique com --domain <exemplo.com.br>');
        process.exit(1);
    }

    const baseUrl = `https://${domain}`;
    console.log(`\n=== INICIANDO EXPORTAÇÃO ESTÁTICA: ${domain} ===\n`);

    const rootDir = targetDir;
    const publicDir = path.join(rootDir, 'public');
    const srcHtmlDir = path.join(rootDir, 'src', 'html');
    ensureDirSync(publicDir);
    ensureDirSync(srcHtmlDir);

    // 1. URLs dos sitemaps
    console.log('1. Coletando URLs dos sitemaps...');
    const masterUrls = new Set();
    masterUrls.add(baseUrl);

    const sitemapQueue = [`${baseUrl}/sitemap.xml`, `${baseUrl}/wp-sitemap.xml`];
    const visitedSitemaps = new Set();

    while (sitemapQueue.length > 0) {
        const sUrl = sitemapQueue.shift();
        if (visitedSitemaps.has(sUrl)) continue;
        visitedSitemaps.add(sUrl);

        try {
            const res = await fetchWithRetry(sUrl, {}, 2, 8000);
            if (res && res.status === 200) {
                const text = await res.text();
                const locs = text.match(/<loc>([^<]+)<\/loc>/g) || [];
                for (const l of locs) {
                    const u = l.replace(/<\/?loc>/g, '').trim();
                    if (u.endsWith('.xml')) {
                        if (!visitedSitemaps.has(u)) sitemapQueue.push(u);
                    } else {
                        try {
                            const parsed = new URL(u);
                            if (parsed.hostname === domain || parsed.hostname === `www.${domain}`) {
                                masterUrls.add(`${baseUrl}${parsed.pathname}`);
                            }
                        } catch(e) {}
                    }
                }
            }
        } catch(e) {}
    }

    const urlList = Array.from(masterUrls);
    console.log(`Total de URLs identificadas: ${urlList.length}`);

    const allDiscoveredAssets = new Set();
    let savedCount = 0;

    for (let i = 0; i < urlList.length; i++) {
        const pageUrl = urlList[i];
        const relPath = getPageRelativePath(pageUrl, baseUrl);
        const rootDest = path.join(rootDir, relPath);
        const srcHtmlDest = path.join(srcHtmlDir, relPath);

        const res = await fetchWithRetry(pageUrl, {}, 3, 12000);
        if (res && res.status === 200) {
            const html = await res.text();
            extractAssetUrls(html).forEach(a => allDiscoveredAssets.add(a));

            const cleaned = cleanHtml(html, domain);
            ensureDirSync(path.dirname(rootDest));
            ensureDirSync(path.dirname(srcHtmlDest));
            fs.writeFileSync(rootDest, cleaned, 'utf-8');
            fs.writeFileSync(srcHtmlDest, cleaned, 'utf-8');
            savedCount++;
            console.log(`[${savedCount}/${urlList.length}] Salvo: ${pageUrl}`);
        } else {
            console.log(`[Pular] Status diferente de 200: ${pageUrl}`);
        }

        // Polite delay
        await new Promise(r => setTimeout(r, 250));
    }

    console.log(`\nTodas as ${savedCount} páginas HTML foram exportadas com sucesso!`);
}

if (require.main === module) {
    const domainArg = process.argv[2] || '';
    exportSite(process.cwd(), domainArg).catch(console.error);
}

module.exports = { exportSite };
