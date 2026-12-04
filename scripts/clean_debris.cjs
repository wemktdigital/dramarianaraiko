const fs = require('fs');
const path = require('path');

function getAllFiles(dir) {
    let res = [];
    if (!fs.existsSync(dir)) return res;
    fs.readdirSync(dir, { withFileTypes: true }).forEach(e => {
        const full = path.join(dir, e.name);
        if (e.isDirectory()) res = res.concat(getAllFiles(full));
        else res.push(full);
    });
    return res;
}

function removeEmptyDirs(dir) {
    if (!fs.existsSync(dir)) return;
    let items = fs.readdirSync(dir);
    items.forEach(item => {
        const full = path.join(dir, item);
        if (fs.statSync(full).isDirectory()) {
            removeEmptyDirs(full);
        }
    });
    items = fs.readdirSync(dir);
    if (items.length === 0) {
        fs.rmdirSync(dir);
    }
}

console.log('=== INICIANDO LIMPEZA PROFUNDA DE ASSETS & BACKEND ===\n');

// 1. Mapear todos os assets necessários em plugins a partir do HTML e CSS
let allText = '';
getAllFiles('src').forEach(f => {
    if (/\.(html|astro|js|ts|css)$/i.test(f)) allText += fs.readFileSync(f, 'utf-8') + '\n';
});

const neededPluginFiles = new Set();
const regex = /(?:\/)?wp-content\/plugins\/([a-zA-Z0-9_\-\.\/]+)/g;
let m;
while ((m = regex.exec(allText)) !== null) {
    let clean = m[1].split('?')[0].split('#')[0].replace(/['\x22\)\;\,].*$/, '').trim();
    if (clean) neededPluginFiles.add(clean.toLowerCase());
}

// Buscar assets referenciados dentro dos CSS dos plugins (fontes fa-*, eicons, webfonts, etc)
const allPluginFiles = getAllFiles('public/wp-content/plugins');
allPluginFiles.forEach(fullPath => {
    if (fullPath.endsWith('.css')) {
        try {
            const content = fs.readFileSync(fullPath, 'utf-8');
            const urlRegex = /url\(\s*['\x22]?([^'\x22\)]+)['\x22]?\s*\)/g;
            let urlMatch;
            while ((urlMatch = urlRegex.exec(content)) !== null) {
                let u = urlMatch[1].split('?')[0].split('#')[0].trim();
                if (u.startsWith('data:') || u.startsWith('http://') || u.startsWith('https://')) continue;
                let resolved;
                if (u.startsWith('/wp-content/plugins/')) {
                    resolved = u.replace('/wp-content/plugins/', '');
                } else if (u.startsWith('wp-content/plugins/')) {
                    resolved = u.replace('wp-content/plugins/', '');
                } else {
                    const cssDir = path.dirname(fullPath);
                    const resolvedPath = path.resolve(cssDir, u);
                    const pluginsBase = path.resolve('public', 'wp-content', 'plugins');
                    if (resolvedPath.startsWith(pluginsBase)) {
                        resolved = path.relative(pluginsBase, resolvedPath).replace(/\\/g, '/');
                    }
                }
                if (resolved) {
                    neededPluginFiles.add(resolved.toLowerCase());
                }
            }
        } catch(e){}
    }
});

console.log(`Assets identificados como necessários em plugins: ${neededPluginFiles.size}`);

// 2. Limpar public/wp-content/plugins
let pluginsDeleted = 0;
let pluginsKept = 0;
const pluginsBase = path.resolve('public', 'wp-content', 'plugins');

allPluginFiles.forEach(file => {
    const rel = path.relative(pluginsBase, file).replace(/\\/g, '/').toLowerCase();
    // Se for PHP, SCSS, TWIG, MD, TXT, POT, PO, LOCK -> sempre deletar
    const isGarbageExt = /\.(php|scss|twig|md|txt|pot|po|lock|log|bak)$/i.test(file);
    const isElementorChunk = /^elementor\/assets\/js\/chunks\/[^/]+\.min\.js$/i.test(rel);
    if (isGarbageExt || (!neededPluginFiles.has(rel) && !isElementorChunk)) {
        fs.unlinkSync(file);
        pluginsDeleted++;
    } else {
        pluginsKept++;
    }
});

console.log(`[Plugins] Removidos: ${pluginsDeleted} arquivos.`);
console.log(`[Plugins] Mantidos estritamente necessários: ${pluginsKept} arquivos.`);
removeEmptyDirs(pluginsBase);

// 3. Limpar public/wp-content/themes
let themesDeleted = 0;
getAllFiles('public/wp-content/themes').forEach(file => {
    if (/\.(php|txt|htaccess|md|pot|po)$/i.test(file)) {
        fs.unlinkSync(file);
        themesDeleted++;
    }
});
console.log(`[Themes] Arquivos PHP/lixo removidos: ${themesDeleted}`);
removeEmptyDirs(path.resolve('public', 'wp-content', 'themes'));

// 4. Limpar public/wp-content/uploads
let uploadsDeleted = 0;
getAllFiles('public/wp-content/uploads').forEach(file => {
    if (/\.(php|zip|gz|tar|htaccess|html)$/i.test(file)) {
        fs.unlinkSync(file);
        uploadsDeleted++;
    }
});
console.log(`[Uploads] Arquivos PHP/ZIP/lixo removidos: ${uploadsDeleted}`);
removeEmptyDirs(path.resolve('public', 'wp-content', 'uploads'));

// 5. Limpar wp-content na raiz (se existir)
if (fs.existsSync('wp-content')) {
    getAllFiles('wp-content').forEach(file => {
        if (/\.(php|zip|gz|tar|htaccess|html|twig|scss|md|pot|po)$/i.test(file)) {
            fs.unlinkSync(file);
        }
    });
    removeEmptyDirs(path.resolve('wp-content'));
    console.log('[wp-content raiz] Higienizado.');
}

console.log('\n=== LIMPEZA CONCLUÍDA COM SUCESSO! ===\n');
