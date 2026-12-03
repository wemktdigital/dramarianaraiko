import express from 'express';
import compression from 'compression';
import { handler as ssrHandler } from './dist/server/entry.mjs';

const app = express();

// Ativar compressão Gzip/Brotli
app.use(compression());

// Servir arquivos estáticos do Astro com cache longo
app.use(express.static('dist/client/', {
    maxAge: '1y',
    immutable: true,
    setHeaders: (res, path) => {
        if (path.includes('/_astro/')) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        }
    }
}));

// Deixar o Astro lidar com o restante das rotas (SSR)
app.use(ssrHandler);

const port = process.env.PORT || 4321;
app.listen(port, () => {
    console.log(`Servidor rodando em http://localhost:${port}`);
});
