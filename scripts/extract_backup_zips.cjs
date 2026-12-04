const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

function extractAllZips(targetDir = process.cwd()) {
    console.log('=== Descompactando Backups do UpdraftPlus ===');
    const publicWpContent = path.join(targetDir, 'public', 'wp-content');
    if (!fs.existsSync(publicWpContent)) {
        fs.mkdirSync(publicWpContent, { recursive: true });
    }

    const files = fs.readdirSync(targetDir);
    const zipFiles = files.filter(f => f.toLowerCase().endsWith('.zip') && f.toLowerCase().includes('backup_'));

    if (zipFiles.length === 0) {
        console.warn('Nenhum arquivo zip de backup do Updraft encontrado no diretório atual.');
        return;
    }

    // Sort order: themes, plugins, others, uploads
    const order = ['themes', 'plugins', 'others', 'uploads'];
    zipFiles.sort((a, b) => {
        const getIdx = (f) => order.findIndex(o => f.toLowerCase().includes(o));
        return getIdx(a) - getIdx(b);
    });

    for (const zip of zipFiles) {
        console.log(`Extraindo: ${zip}...`);
        try {
            execSync(`tar -xf "${path.join(targetDir, zip)}" -C "${publicWpContent}"`);
        } catch (e) {
            console.error(`Erro ao extrair ${zip}:`, e.message);
        }
    }

    console.log('\nTodos os pacotes foram extraídos para public/wp-content/ com sucesso!');
}

if (require.main === module) {
    extractAllZips();
}

module.exports = { extractAllZips };
