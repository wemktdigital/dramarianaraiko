const fs = require('fs');
const path = require('path');

function getAllFiles(dir, filterFn) {
    let results = [];
    if (!fs.existsSync(dir)) return results;
    for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, item.name);
        if (item.isDirectory()) {
            if (item.name !== 'node_modules' && item.name !== '.astro' && item.name !== 'dist') {
                results = results.concat(getAllFiles(full, filterFn));
            }
        } else if (filterFn(full)) {
            results.push(full);
        }
    }
    return results;
}

function fixContent(txt, domain) {
    let res = txt;
    if (domain) {
        const escapedDomain = domain.replace(/\./g, '\\.');
        // JSON escaped URL with domain
        const jsonDomainRegex = new RegExp(`https?:\\\\/\\\\/([a-z0-9-]+\\.)?${escapedDomain}`, 'gi');
        res = res.replace(jsonDomainRegex, '');

        // Normal URL with domain
        const normalDomainRegex = new RegExp(`https?:\\/\\/([a-z0-9-]+\\.)?${escapedDomain}(?:\\/|$)`, 'gi');
        res = res.replace(normalDomainRegex, '/');
    } else {
        // Generic fallback if domain is not provided: match any http/https domain before /wp-content
        res = res.replace(/https?:\\\/\\\/[a-z0-9.-]+(?=\\\/wp-content)/gi, '');
        res = res.replace(/https?:\/\/[a-z0-9.-]+(?=\/wp-content)/gi, '');
    }
    return res;
}

function fixAllBackgrounds(targetDir = process.cwd(), domain = '') {
    console.log(`=== Corrigindo Backgrounds e Assets Locais (Domínio: ${domain || 'Auto-detect'}) ===`);
    const publicDir = path.join(targetDir, 'public');
    const srcHtmlDir = path.join(targetDir, 'src', 'html');

    // 1. CSS files
    const cssFiles = getAllFiles(publicDir, f => f.endsWith('.css'))
        .concat(getAllFiles(path.join(targetDir, 'wp-content'), f => f.endsWith('.css')));

    let cssMod = 0;
    for (const f of cssFiles) {
        const orig = fs.readFileSync(f, 'utf-8');
        const fixed = fixContent(orig, domain);
        if (fixed !== orig) {
            fs.writeFileSync(f, fixed, 'utf-8');
            cssMod++;
        }
    }
    console.log(`Arquivos CSS atualizados: ${cssMod}/${cssFiles.length}`);

    // 2. HTML files
    const htmlFiles = getAllFiles(srcHtmlDir, f => f.endsWith('.html'))
        .concat(getAllFiles(targetDir, f => f.endsWith('.html') && !f.includes('dist')));

    let htmlMod = 0;
    for (const f of htmlFiles) {
        const orig = fs.readFileSync(f, 'utf-8');
        const fixed = fixContent(orig, domain);
        if (fixed !== orig) {
            fs.writeFileSync(f, fixed, 'utf-8');
            htmlMod++;
        }
    }
    console.log(`Arquivos HTML atualizados: ${htmlMod}/${htmlFiles.length}`);

    // 3. Mirror uploads to root wp-content for dual serving
    const uploadsDir = path.join(publicDir, 'wp-content', 'uploads');
    const rootUploadsDir = path.join(targetDir, 'wp-content', 'uploads');
    if (fs.existsSync(uploadsDir)) {
        const allImgs = getAllFiles(uploadsDir, f => f.match(/\.(png|jpg|jpeg|webp)$/i));
        let mirrored = 0;
        for (const img of allImgs) {
            const rel = path.relative(uploadsDir, img);
            const rootTarget = path.join(rootUploadsDir, rel);
            if (!fs.existsSync(rootTarget)) {
                fs.mkdirSync(path.dirname(rootTarget), { recursive: true });
                fs.copyFileSync(img, rootTarget);
                mirrored++;
            }
        }
        console.log(`Imagens espelhadas para compatibilidade: ${mirrored}`);
    }

    console.log('=== Correção de Backgrounds Concluída! ===');
}

if (require.main === module) {
    const domainArg = process.argv[2] || '';
    fixAllBackgrounds(process.cwd(), domainArg);
}

module.exports = { fixAllBackgrounds };
