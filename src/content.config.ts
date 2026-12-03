import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
	loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/blog" }),
	schema: ({ image }) => z.object({
		title: z.string(),
		excerpt: z.string(),
		date: z.string(),
		img: image().optional(),
			hidden: z.boolean().optional(),
	}),
});

/**
 * Landing pages de anúncio — mesmo padrão visual das páginas de "Doenças e Tratamentos"
 * (hero + conteúdo + CTA), mas como arquivos de conteúdo próprios em vez de um array TS
 * fixo: cada anúncio/campanha pode ter a sua, criada/editada/duplicada com segurança
 * (é só um arquivo de texto, git-versionado) sem tocar em layout ou componentes.
 */
const landing = defineCollection({
	loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/landing" }),
	schema: ({ image }) => z.object({
		title: z.string(),
		heroIntro: z.string(),
		img: image().optional(),
		bullets: z.array(z.string()).optional(),
			estilo: z.object({
			corFundo: z.string().optional(),
			corTexto: z.string().optional(),
			corDestaque: z.string().optional(),
			larguraMax: z.string().optional(),
			tamanhoFonteCorpo: z.string().optional(),
		}).optional(),
		bulletsDestaque: z.boolean().optional(),
		ctaTexto: z.string().optional(),
	hidden: z.boolean().optional(),
	}),
});

export const collections = { blog, landing };
