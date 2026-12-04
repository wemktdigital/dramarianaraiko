const GTM_MARKER = '<!-- Snippet do Gerenciador de Tags do Google adicionado pelo Site Kit -->';

const CONSENT_BEFORE_GTM = `<script>
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('consent', 'default', {
	ad_storage: 'denied',
	ad_user_data: 'denied',
	ad_personalization: 'denied',
	analytics_storage: 'denied',
	functionality_storage: 'granted',
	personalization_storage: 'denied',
	security_storage: 'granted',
	wait_for_update: 500
});
gtag('set', 'ads_data_redaction', true);
gtag('set', 'url_passthrough', true);
</script>
`;

export function prepareHtml(html) {
	let out = html.replace(
		'window.wePsThird.push(function(){f.parentNode.insertBefore(j,f);});',
		'f.parentNode.insertBefore(j,f);'
	);
	if (!out.includes("gtag('set', 'ads_data_redaction'")) {
		out = out.replace(GTM_MARKER, CONSENT_BEFORE_GTM + GTM_MARKER);
	}
	return out;
}
