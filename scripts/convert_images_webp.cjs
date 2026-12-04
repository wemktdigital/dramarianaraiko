const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

function getFiles(dir, exts) {
    let results = [];
    if (!fs.existsSync(dir)) return results;
    for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, item.name);
        if (item.isDirectory()) {
            results = results.concat(getFiles(full, exts));
        } else if (exts.some(ext => item.name.toLowerCase().endsWith(ext))) {
            results.push(full);
        }
    }
    return results;
}

async function convertAllImages(targetDir = process.cwd()) {
    console.log('=== Iniciando Conversão de Imagens para WebP com Sharp ===');

    const uploadsDir = path.join(targetDir, 'public', 'wp-content', 'uploads');
    const imageFiles = getFiles(uploadsDir, ['.png', '.jpg', '.jpeg']);
    console.log(`Total de imagens PNG/JPG encontradas: ${imageFiles.length}`);

    let converted = 0;
    let skipped = 0;
    let failed = 0;
    let totalBytesBefore = 0;
    let totalBytesAfter = 0;

    const concurrency = 6;
    const queue = [...imageFiles];

    async function worker() {
        while (queue.length > 0) {
            const file = queue.shift();
            const ext = path.extname(file);
            const webpFile = file.slice(0, -ext.length) + '.webp';
            const rootWebpFile = path.join(targetDir, 'wp-content', path.relative(path.join(targetDir, 'public', 'wp-content'), webpFile));

            try {
                const statBefore = fs.statSync(file);
                totalBytesBefore += statBefore.size;

                if (fs.existsSync(webpFile) && fs.statSync(webpFile).size > 0) {
                    const statAfter = fs.statSync(webpFile);
                    totalBytesAfter += statAfter.size;
                    skipped++;
                } else {
                    const image = sharp(file);
                    const metadata = await image.metadata();

                    if (metadata.width && metadata.width > 2560) {
                        await image
                            .resize(2560, null, { withoutEnlargement: true })
                            .webp({ quality: 82, effort: 6 })
                            .toFile(webpFile);
                    } else {
                        await image
                            .webp({ quality: 82, effort: 6 })
                            .toFile(webpFile);
                    }

                    const statAfter = fs.statSync(webpFile);
                    totalBytesAfter += statAfter.size;

                    // Mirror to wp-content/
                    const rootDir = path.dirname(rootWebpFile);
                    if (!fs.existsSync(rootDir)) fs.mkdirSync(rootDir, { recursive: true });
                    fs.copyFileSync(webpFile, rootWebpFile);

                    converted++;
                }
            } catch (err) {
                failed++;
                try { totalBytesAfter += fs.statSync(file).size; } catch(e){}
            }

            const processed = converted + skipped + failed;
            if (processed % 50 === 0 || queue.length === 0) {
                console.log(`Processadas: ${processed}/${imageFiles.length} | Convertidas: ${converted} | Já existentes: ${skipped} | Falhas: ${failed}`);
            }
        }
    }

    const workers = Array(concurrency).fill(null).map(() => worker());
    await Promise.all(workers);

    const savedMb = (totalBytesBefore - totalBytesAfter) / (1024 * 1024);
    const beforeMb = totalBytesBefore / (1024 * 1024);
    const afterMb = totalBytesAfter / (1024 * 1024);

    console.log('\n=== Conversão de Imagens Concluída! ===');
    console.log(`Total de imagens processadas: ${imageFiles.length}`);
    console.log(`Convertidas agora: ${converted}`);
    console.log(`Tamanho antes: ${beforeMb.toFixed(2)} MB`);
    console.log(`Tamanho após WebP: ${afterMb.toFixed(2)} MB`);
    console.log(`Economia total: ${savedMb.toFixed(2)} MB (${((savedMb / beforeMb) * 100).toFixed(1)}%)\n`);
}

if (require.main === module) {
    convertAllImages().catch(console.error);
}

module.exports = { convertAllImages };
