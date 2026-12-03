import { defineMiddleware } from "astro:middleware";

export const onRequest = defineMiddleware(async (context, next) => {
    const response = await next();
    const url = new URL(context.request.url);

    // Arquivos em /_astro/ são imutáveis (possuem hash no nome)
    if (url.pathname.startsWith("/_astro/")) {
        response.headers.set(
            "Cache-Control",
            "public, max-age=31536000, immutable"
        );
    }

    return response;
});
