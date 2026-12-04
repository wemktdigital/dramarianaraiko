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

const GTM_DELAYED = 'window.wePsThird.push(function(){f.parentNode.insertBefore(j,f);});';
const GTM_IMMEDIATE = 'f.parentNode.insertBefore(j,f);';

const LAYOUT_FIX = `<style id="we-fix-layout">
.elementor-location-footer{content-visibility:visible!important;contain-intrinsic-size:none!important}
.elementor-element-35c96c85,
.elementor-element-2fc6b05e{overflow-x:clip}
.elementor-element-35c96c85>.e-con-inner>.elementor-shape-bottom,
.elementor-element-2fc6b05e>.e-con-inner>.elementor-shape-bottom{width:100vw;left:50%;right:auto;margin-left:-50vw}
</style>
`;

const CLICK_GUARD = `<script id="we-gtm-click">
document.addEventListener('click',function(ev){
  if(window.__weGtmLive)return;
  if(window.google_tag_manager&&window.google_tag_manager['GTM-PK2VKBB2']){window.__weGtmLive=1;return;}
  var t=ev.target;
  if(!t||!t.closest)return;
  var link=t.closest('a');
  if(!link||!link.closest('.capturar-whatsapp,.capturar-telefone,.capturar-doctoralia'))return;
  ev.preventDefault();
  ev.stopPropagation();
  if(window.wePsRunThird)window.wePsRunThird();
  var waited=0;
  var timer=setInterval(function(){
    waited+=50;
    var live=window.google_tag_manager&&window.google_tag_manager['GTM-PK2VKBB2'];
    if(live||waited>=1500){
      clearInterval(timer);
      window.__weGtmLive=1;
      setTimeout(function(){link.click();},live?80:0);
    }
  },50);
},true);
</script>
`;

const FONT_ARM = `<script id="we-ps-fonts-js">
(function(){
  function arm(){
    requestAnimationFrame(function(){
      requestAnimationFrame(function(){
        document.querySelectorAll("style.we-ps-fonts").forEach(function(s){s.media="all"});
      });
    });
  }
  var hero=document.querySelector("img.we-ps-hero,img.we-ps-banner,img.we-ps-lcp");
  if(hero&&!hero.complete){hero.addEventListener("load",arm);hero.addEventListener("error",arm);}
  else arm();
})();
</script>`;
const PAINT_YIELD = '<script id="we-ps-paint">void 0</script>';
const BELOW_FOLD = `<style id="we-ps-fold">html:not(.we-ps-on) .elementor-location-single>.e-con.e-parent:has(>img.we-ps-hero)~.e-con.e-parent{content-visibility:hidden!important}</style>`;
const LATE_CSS = `<script id="we-ps-late-js">
(function(){
  function arm(){
    requestAnimationFrame(function(){
      requestAnimationFrame(function(){
        document.documentElement.classList.add("we-ps-on");
        document.querySelectorAll("style.we-ps-late").forEach(function(s){s.media="all"});
      });
    });
  }
  var hero=document.querySelector("img.we-ps-hero,img.we-ps-banner,img.we-ps-lcp");
  if(hero&&!hero.complete){hero.addEventListener("load",arm);hero.addEventListener("error",arm);}
  else arm();
})();
</script>`;

function isConversionPage(html) {
	return /rel="canonical" href="https:\/\/dramarianaraiko\.com\.br\/obrigado(-ligacao)?\/"/.test(html);
}

function footerStartsOnFirstScreen(html) {
	const content = html.indexOf('id="content"');
	const footer = html.indexOf('data-elementor-type="footer"');
	return content > 0 && footer > content && footer - content < 12000;
}

export function prepareHtml(html) {
	let out = html;
	if (isConversionPage(out)) {
		out = out.replace(GTM_DELAYED, GTM_IMMEDIATE);
	}
	out = out.replace(
		/\s*\/\/ Reprocessamento periódico para elementos que carregam com delay\s*var tentativas = 0;[\s\S]*?\}, 1000\);/,
		''
	);
	out = out.replace(
		/\s*\/\/ Diagnóstico automático após 5 segundos\s*setTimeout\(function\(\) \{\s*window\.diagnosticarSistema\(\);\s*\}, 5000\);/,
		''
	);
	if (!out.includes("gtag('set', 'ads_data_redaction'")) {
		out = out.replace(GTM_MARKER, CONSENT_BEFORE_GTM + GTM_MARKER);
	}
	if (!isConversionPage(out) && !out.includes('id="we-gtm-click"')) {
		out = out.replace('</head>', CLICK_GUARD + '</head>');
	}
	if (!out.includes('id="we-fix-layout"')) {
		out = out.replace(/(<style id="we-ps">[\s\S]*?<\/style>)/, '$1' + LAYOUT_FIX);
	}
	if (!out.includes('<head>\n<meta charset="UTF-8">') && !out.includes('<head><meta charset="UTF-8">')) {
		out = out.replace(/<meta charset="UTF-8">\s*/, '');
		out = out.replace('<head>', '<head>\n<meta charset="UTF-8">');
	}
	const shortPage = footerStartsOnFirstScreen(out);
	if (!shortPage && !out.includes('class="we-ps-late"')) {
		out = out.replace(/<style id="(loop-[^"]*)"/g, '<style id="$1" media="print" class="we-ps-late"');
	}
	if (!shortPage && !out.includes('id="we-ps-paint"')) {
		out = out.replace(
			/(<img\b[^>]*class="[^"]*\bwe-ps-(?:hero|banner|lcp)\b[^>]*>)/,
			'$1' + PAINT_YIELD
		);
	}
	if (!out.includes('id="we-ps-late-js"') && out.includes('id="we-ps-paint"')) {
		if (!out.includes('id="we-ps-fold"')) {
			out = out.replace('</head>', BELOW_FOLD + '</head>');
		}
		out = out.replace('</body>', LATE_CSS + '</body>');
	}
	if (!out.includes('class="we-ps-fonts"')) {
		const fonts = out.match(/<style id="google-fonts-latin-css">[\s\S]*?<\/style>/);
		if (fonts) {
			out = out.replace(fonts[0], '');
			const lateFonts = fonts[0].replace(
				'<style id="google-fonts-latin-css">',
				'<style id="google-fonts-latin-css" media="print" class="we-ps-fonts">'
			);
			out = out.replace('</body>', lateFonts + FONT_ARM + '</body>');
		}
	}
	if (shortPage) {
		out = out.replace(
			/(<img\s+)fetchpriority="low" decoding="async" (width="683" height="1024" src="\/wp-content\/uploads\/2025\/10\/IMG_8217-683x1024\.jpg\.webp")/,
			'$1fetchpriority="high" decoding="sync" $2'
		);
		out = out.replace(
			/(src="\/wp-content\/uploads\/2025\/10\/IMG_8217-683x1024\.jpg\.webp"[^>]*?) loading="lazy"/,
			'$1 loading="eager"'
		);
	}
	return out;
}
