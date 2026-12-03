export const headerNav = [
	{ href: "/", label: "Home" },
	{ href: "/sobre/", label: "Sobre" },
	{ href: "/doencas-e-tratamentos/", label: "Doenças e Tratamentos" },
	{ href: "/local/", label: "Local" },
	{ href: "/contato/", label: "Contato" },
] as const;

export const footerNav = [
	...headerNav,
	{ href: "/termos-de-uso/", label: "Termos de Uso" },
	{ href: "/politica-de-privacidade/", label: "Política de Privacidade" },
] as const;
