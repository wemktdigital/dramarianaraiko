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

const LAYOUT_FIX = `<style id="we-fix-layout">
.elementor-location-footer{content-visibility:visible!important;contain-intrinsic-size:none!important}
.elementor-element-35c96c85,
.elementor-element-2fc6b05e{overflow-x:clip}
.elementor-element-35c96c85>.e-con-inner>.elementor-shape-bottom,
.elementor-element-2fc6b05e>.e-con-inner>.elementor-shape-bottom{width:100vw;left:50%;right:auto;margin-left:-50vw}
</style>
`;

export function prepareHtml(html) {
	let out = html.replace(
		'window.wePsThird.push(function(){f.parentNode.insertBefore(j,f);});',
		'f.parentNode.insertBefore(j,f);'
	);
	if (!out.includes("gtag('set', 'ads_data_redaction'")) {
		out = out.replace(GTM_MARKER, CONSENT_BEFORE_GTM + GTM_MARKER);
	}
	if (!out.includes('id="we-fix-layout"')) {
		out = out.replace('</head>', LAYOUT_FIX + '</head>');
	}
	return out;
}
