export type LpCard = { title: string; text: string; icon: 'stethoscope' | 'clipboard' | 'target' };
export type LpReason = { text: string; icon: 'medal' | 'people' | 'pin' };
export type LpStep = { title: string; icon: 'whatsapp' | 'chat' | 'calendar' };

export type LandingContent = {
	slug: string;
	path: string;
	logoVariant: 'full' | 'no-specialty';
	seoTitle: string;
	seoDescription: string;
	ogImage: string;
	badge: string;
	headline: string;
	subheadline: string;
	heroImage: string;
	heroImageAlt: string;
	credentialTag: string;
	highlight: string;
	ctaNote: string;
	aboutSectionTitle: string;
	aboutBody: string;
	aboutImage: string;
	infoTitle: string;
	infoBody: string;
	infoImage: string;
	infoImageAlt: string;
	humanizedTitle: string;
	cards: LpCard[];
	whyTitle: string;
	reasons: LpReason[];
	stepsTitle: string;
	steps: LpStep[];
	finalTitle: string;
	finalText: string;
};

const BIO = `A Dra. Mariana é médica oftalmologista formada pela Faculdade de Medicina de Campos. Nascida em Minas Gerais, veio para São Paulo em 2008 para fazer a Residência Médica no Instituto de Oftalmologia Tadeu Cvintal. Realizou especialização em Estrabismo, Oftalmopediatria e Córnea pela Faculdade de Medicina da Universidade de São Paulo (FMUSP).

Possui título de especialista pelo Conselho Brasileiro de Oftalmologia (CBO) e pelo International Council of Ophthalmology (ICO). É membro da Sociedade Brasileira de Oftalmologia Pediátrica (SBOP) e do Centro Brasileiro de Estrabismo (CBE).

Faz parte da equipe médica do setor de Estrabismo do Hospital das Clínicas da USP e do Instituto Strabos. Além disso, atende em consultório particular em São Paulo.

É apaixonada pela Oftalmologia em geral, mas trabalhar com bebês, crianças e adolescentes é o que realmente a encanta. A Dra. Mariana alia sua grande experiência clínica e cirúrgica à paciência e empatia. Seu objetivo é realizar um atendimento altamente especializado, humanizado e individualizado para atender as necessidades de cada paciente e suas famílias.`;

const CARDS: LpCard[] = [
	{
		title: 'Consulta cuidadosa',
		text: 'Avalio cada caso com calma, atenção e profissionalismo.',
		icon: 'stethoscope',
	},
	{
		title: 'Análise dos exames',
		text: 'Avalio os exames existentes e solicito novos, se necessário.',
		icon: 'clipboard',
	},
	{
		title: 'Conduta individualizada',
		text: 'Indico o tratamento mais adequado para buscar mais conforto e qualidade de vida.',
		icon: 'target',
	},
];

const STEPS: LpStep[] = [
	{ title: 'Entre em contato pelo WhatsApp', icon: 'whatsapp' },
	{ title: 'Converse com a nossa equipe', icon: 'chat' },
	{ title: 'Agende sua consulta particular', icon: 'calendar' },
];

const HERO = '/wp-content/uploads/2026/12/hero-mariana-lp.webp';
const SOBRE = '/wp-content/uploads/2026/12/sobre-mariana-lp.webp';
const OLHO = '/wp-content/uploads/2026/12/olho-estrabismo-lp.webp';
const CRIANCA = '/wp-content/uploads/2026/12/crianca-oftalmo-lp.webp';

export const CRM_RQE = 'CRM-SP 133235 | RQE 49409';
export const CTA_HREF = '/obrigado/';
export const PHONE_DISPLAY = '(11) 94510-7074';
export const ADDRESS = 'Alameda dos Nhambiquaras, 156 — Moema, São Paulo — SP';

export const landings: Record<string, LandingContent> = {
	'estrabismo-adulto': {
		slug: 'estrabismo-adulto',
		path: '/uncategorized/estrabismo-adulto/',
		logoVariant: 'no-specialty',
		seoTitle: 'Estrabismo em Adultos em Moema | Dra. Mariana Raiko',
		seoDescription:
			'Tratamento especializado para o estrabismo na vida adulta. Atendimento 100% particular em Moema, São Paulo. CRM-SP 133235 | RQE 49409.',
		ogImage: HERO,
		badge: 'ESTRABISMO EM ADULTOS',
		headline: 'Tratamento especializado para o estrabismo na vida adulta',
		subheadline:
			'Conviver com estrabismo pode trazer visão dupla, cansaço visual e insegurança. Uma avaliação individualizada ajuda a compreender cada caso.',
		heroImage: HERO,
		heroImageAlt: 'Dra. Mariana Mazzini Raiko, oftalmologista especialista em estrabismo',
		credentialTag: CRM_RQE,
		highlight: 'Atendimento particular especializado — Mais de 10 anos de experiência',
		ctaNote: 'Atendimento 100% particular · Sem convênios',
		aboutSectionTitle: 'Sobre a Dra. Mariana Mazzini Raiko',
		aboutBody: BIO,
		aboutImage: SOBRE,
		infoTitle: 'O que é o estrabismo?',
		infoBody:
			'O estrabismo é o desalinhamento dos olhos, em que cada olho aponta para uma direção diferente. Em adultos, pode causar visão dupla, fadiga visual, dores de cabeça e impacto na autoestima. O diagnóstico preciso orienta a melhor conduta — clínica ou cirúrgica — para cada paciente.',
		infoImage: OLHO,
		infoImageAlt: 'Close-up de olho humano em contexto oftalmológico',
		humanizedTitle: 'Atendimento humanizado e individualizado',
		cards: CARDS,
		whyTitle: 'Por que agendar com a Dra. Mariana?',
		reasons: [
			{ text: 'Especialista em estrabismo adulto e infantil', icon: 'medal' },
			{ text: 'Consulta atenciosa e individualizada', icon: 'people' },
			{ text: 'Consultório particular em Moema, São Paulo', icon: 'pin' },
		],
		stepsTitle: 'Agende sua consulta particular — É rápido e fácil!',
		steps: STEPS,
		finalTitle: 'Seu caso merece uma avaliação individualizada.',
		finalText:
			'Atendimento exclusivamente particular, sem convênios, em Moema, São Paulo.',
	},
	'tratamento-estrabismo-infantil': {
		slug: 'tratamento-estrabismo-infantil',
		path: '/uncategorized/tratamento-estrabismo-infantil/',
		logoVariant: 'full',
		seoTitle: 'Estrabismo Infantil em Moema | Dra. Mariana Raiko',
		seoDescription:
			'Tratamento especializado de estrabismo infantil com atendimento humanizado. Consultório particular em Moema. CRM-SP 133235 | RQE 49409.',
		ogImage: HERO,
		badge: 'ESTRABISMO INFANTIL',
		headline: 'Cuidado especializado para o estrabismo na infância',
		subheadline:
			'O estrabismo infantil exige avaliação precoce e acompanhamento dedicado. Uma consulta individualizada ajuda a proteger o desenvolvimento visual da criança.',
		heroImage: HERO,
		heroImageAlt: 'Dra. Mariana Mazzini Raiko, especialista em oftalmopediatria e estrabismo',
		credentialTag: CRM_RQE,
		highlight: 'Atendimento particular especializado — Mais de 10 anos de experiência',
		ctaNote: 'Atendimento 100% particular · Sem convênios',
		aboutSectionTitle: 'Sobre a Dra. Mariana Mazzini Raiko',
		aboutBody: BIO,
		aboutImage: SOBRE,
		infoTitle: 'O que é o estrabismo infantil?',
		infoBody:
			'Na infância, o desalinhamento dos olhos pode interferir no desenvolvimento da visão. Quadros como esotropia e exotropia pedem avaliação oftalmopediátrica cuidadosa para definir o melhor caminho — óculos, oclusão (tampão), prismas ou cirurgia, quando indicada.',
		infoImage: CRIANCA,
		infoImageAlt: 'Criança em consulta oftalmológica acolhedora',
		humanizedTitle: 'Atendimento humanizado e individualizado',
		cards: CARDS,
		whyTitle: 'Por que agendar com a Dra. Mariana?',
		reasons: [
			{ text: 'Especialista em oftalmopediatria e estrabismo infantil', icon: 'medal' },
			{ text: 'Consulta atenciosa, lúdica e adaptada à idade', icon: 'people' },
			{ text: 'Consultório particular em Moema, São Paulo', icon: 'pin' },
		],
		stepsTitle: 'Agende sua consulta particular — É rápido e fácil!',
		steps: STEPS,
		finalTitle: 'O olhar do seu filho merece uma avaliação individualizada.',
		finalText:
			'Atendimento exclusivamente particular, sem convênios, em Moema, São Paulo.',
	},
	oftalmopediatria: {
		slug: 'oftalmopediatria',
		path: '/uncategorized/oftalmopediatria/',
		logoVariant: 'full',
		seoTitle: 'Oftalmopediatria em Moema | Dra. Mariana Raiko',
		seoDescription:
			'Oftalmopediatria com atendimento humanizado para bebês, crianças e adolescentes. Consultório particular em Moema. CRM-SP 133235 | RQE 49409.',
		ogImage: HERO,
		badge: 'OFTALMOPEDIATRIA',
		headline: 'Cuidado visual especializado para bebês, crianças e adolescentes',
		subheadline:
			'Da primeira avaliação ao acompanhamento contínuo, o olhar infantil precisa de atenção especializada. Um atendimento acolhedor ajuda a prevenir e tratar alterações precocemente.',
		heroImage: HERO,
		heroImageAlt: 'Dra. Mariana Mazzini Raiko, oftalmopediatra em São Paulo',
		credentialTag: CRM_RQE,
		highlight: 'Atendimento particular especializado — Mais de 10 anos de experiência',
		ctaNote: 'Atendimento 100% particular · Sem convênios',
		aboutSectionTitle: 'Sobre a Dra. Mariana Mazzini Raiko',
		aboutBody: BIO,
		aboutImage: SOBRE,
		infoTitle: 'O que é a oftalmopediatria?',
		infoBody:
			'A oftalmopediatria cuida da saúde ocular de bebês, crianças e adolescentes. Avalia erros refrativos, ambliopia, estrabismo, obstrução das vias lacrimais e outras condições, com exames adaptados à faixa etária e linguagem acolhedora para a família.',
		infoImage: CRIANCA,
		infoImageAlt: 'Atendimento oftalmológico pediátrico humanizado',
		humanizedTitle: 'Atendimento humanizado e individualizado',
		cards: CARDS,
		whyTitle: 'Por que agendar com a Dra. Mariana?',
		reasons: [
			{ text: 'Especialista em oftalmopediatria e estrabismo', icon: 'medal' },
			{ text: 'Atendimento acolhedor para crianças e famílias', icon: 'people' },
			{ text: 'Consultório particular em Moema, São Paulo', icon: 'pin' },
		],
		stepsTitle: 'Agende sua consulta particular — É rápido e fácil!',
		steps: STEPS,
		finalTitle: 'A visão da sua criança merece cuidado especializado.',
		finalText:
			'Atendimento exclusivamente particular, sem convênios, em Moema, São Paulo.',
	},
};
