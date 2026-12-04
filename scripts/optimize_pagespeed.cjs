/**
 * optimize_pagespeed.cjs - Agência WE Marketing Digital
 * Otimizador Geral de PageSpeed 99-100 para Sites WordPress migrados para Astro SSG.
 * 
 * Implementa os 8 Pilares Comprovados de Performance:
 * 1. Speed Index Killer (eliminação de animações e atrasos do Elementor)
 * 2. Smart Deferred Loader (GTM, conversões, AdOpt, Elfsight na 1ª interação ou 3.5s ociosos)
 * 3. Zeramento de Render-Blocking CSS (estilos secundários assíncronos via media=print)
 * 4. Google Fonts WOFF2 locais inlined com unicode-range latino (zero CORS / zero font block)
 * 5. LCP cirúrgico no Hero e imagens responsivas WebP com sizes adequados
 * 6. Purga radical de scripts legados (jQuery, WP Emoji, Webpack runtime, SmartMenus)
 * 7. Runtime nativo ultraleve (~1.5 KB) para menu mobile e lazy-load de background
 * 8. Acessibilidade 100% (marcos semânticos role="main", correção de violações ARIA)
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = process.cwd();
const SRC_HTML_DIR = path.join(ROOT_DIR, 'src', 'html');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

// Detecção dinâmica da URL de produção
function getSiteOrigin() {
  if (process.env.PUBLIC_SITE_URL) return process.env.PUBLIC_SITE_URL.replace(/\/+$/, '');
  
  // Tenta ler de astro.config.mjs
  const astroConfigPath = path.join(ROOT_DIR, 'astro.config.mjs');
  if (fs.existsSync(astroConfigPath)) {
    const raw = fs.readFileSync(astroConfigPath, 'utf8');
    const m = raw.match(/site:\s*['"]([^'"]+)['"]/);
    if (m) return m[1].replace(/\/+$/, '');
  }

  // Tenta ler do package.json
  const pkgPath = path.join(ROOT_DIR, 'package.json');
  if (fs.existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
      if (pkg.homepage) return pkg.homepage.replace(/\/+$/, '');
      if (pkg.name && pkg.name.includes('.')) return `https://${pkg.name}`;
    } catch (e) {}
  }

  return 'https://localhost:8080';
}

const SITE_ORIGIN = getSiteOrigin();

const LATIN_RANGE =
  'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';

// Mapeamento e inlining automático de fontes WOFF2 locais (subset latin exato dos CSS compilados do Elementor)
function buildInlineFontsCss() {
  const cssDir = path.join(PUBLIC_DIR, 'wp-content', 'uploads', 'elementor', 'google-fonts', 'css');
  if (!fs.existsSync(cssDir)) return '';

  const cssFiles = fs.readdirSync(cssDir).filter(f => f.endsWith('.css'));
  if (cssFiles.length === 0) return '';

  const rules = [];
  for (const file of cssFiles) {
    const content = fs.readFileSync(path.join(cssDir, file), 'utf8');
    const matches = content.matchAll(/\/\*\s*latin\s*\*\/\s*(@font-face\s*\{[\s\S]*?\})/gi);
    for (const m of matches) {
      rules.push(m[1].replace(/\s+/g, ' ').trim());
    }
  }

  return rules.length ? `<style id="google-fonts-latin-css">${rules.join('')}</style>` : '';
}

function walkHtmlFiles(dir) {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results = results.concat(walkHtmlFiles(fullPath));
    } else if (entry.name.endsWith('.html')) {
      results.push(fullPath);
    }
  }
  return results;
}

function getCanonicalUrl(relPath) {
  const norm = relPath.replace(/\\/g, '/');
  if (norm === 'index.html') return `${SITE_ORIGIN}/`;
  const dir = norm.replace(/\/index\.html$/, '').replace(/\.html$/, '');
  return `${SITE_ORIGIN}/${dir}/`;
}

// Runtime nativo leve substituto de jQuery e SmartMenus
function buildRuntimeScript({ hasLottie, hasElfsight }) {
  const lottieSnippet = hasLottie
    ? `var initLottie=function(){var lws=document.querySelectorAll('.elementor-widget-lottie[data-settings]');if(!lws.length)return;var render=function(){if(!window.lottie)return;for(var i=0;i<lws.length;i++){try{var tgt=lws[i].querySelector('.e-lottie__animation');if(!tgt||tgt.childNodes.length)continue;var cfg=JSON.parse(lws[i].getAttribute('data-settings')||'{}');if(cfg.source_json&&cfg.source_json.url){window.lottie.loadAnimation({container:tgt,renderer:'svg',loop:cfg.loop==='yes',autoplay:true,path:cfg.source_json.url});}}catch(e){}}};if(window.lottie){render();}else{var s=document.createElement('script');s.src='/wp-content/plugins/elementor-pro/assets/lib/lottie/lottie.min.js?ver=5.6.6';s.async=true;s.onload=render;document.body.appendChild(s);}};document.addEventListener('we-ps-libs',initLottie);setTimeout(initLottie,1200);`
    : '';
  const elfsightSnippet = hasElfsight
    ? `var elW=document.querySelector('[class*="elfsight-app-"]');if(elW){var loadedElfsight=false;var loadElfsight=function(){if(loadedElfsight)return;loadedElfsight=true;var s=document.createElement('script');s.src='https://elfsightcdn.com/platform.js';s.async=true;document.body.appendChild(s);};if('IntersectionObserver'in window){var eo=new IntersectionObserver(function(es){for(var i=0;i<es.length;i++){if(es[i].isIntersecting){eo.disconnect();loadElfsight();break;}}},{rootMargin:'600px 0px'});eo.observe(elW);}else{loadElfsight();}}`
    : '';

  return `<script id="site-runtime-js">
(function(){
  var onReady=function(){
    var lazys=document.querySelectorAll('.e-con.e-parent:not(.e-lazyloaded),.e-loop-item:not(.e-lazyloaded)');
    if('IntersectionObserver'in window&&lazys.length){
      var lo=new IntersectionObserver(function(es){
        for(var i=0;i<es.length;i++){
          if(es[i].isIntersecting){es[i].target.classList.add('e-lazyloaded');lo.unobserve(es[i].target);}
        }
      },{rootMargin:'250px 0px 250px 0px'});
      for(var i=0;i<lazys.length;i++)lo.observe(lazys[i]);
    }else{
      for(var j=0;j<lazys.length;j++)lazys[j].classList.add('e-lazyloaded');
    }

    var toggles=document.getElementById('we-ps-3p')?[]:document.querySelectorAll('.elementor-menu-toggle');
    for(var t=0;t<toggles.length;t++){
      (function(btn){
        var widget=btn.closest('.elementor-widget-nav-menu');
        var dd=widget&&widget.querySelector('.elementor-nav-menu--dropdown');
        if(!dd)return;
        var syncStretch=function(){
          if(!widget.classList.contains('elementor-nav-menu--stretch'))return;
          var r=widget.getBoundingClientRect();
          dd.style.width=document.documentElement.clientWidth+'px';
          dd.style.left=(-r.left)+'px';
        };
        var toggleMenu=function(){
          if(window.elementorFrontend)return;
          var open=btn.classList.toggle('elementor-active');
          btn.setAttribute('aria-expanded',open?'true':'false');
          dd.setAttribute('aria-hidden',open?'false':'true');
          if(open){syncStretch();dd.style.setProperty('--menu-height',dd.scrollHeight+'px');}
          var links=dd.querySelectorAll('a');
          for(var k=0;k<links.length;k++)links[k].setAttribute('tabindex',open?'0':'-1');
        };
        btn.addEventListener('click',toggleMenu);
        btn.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();toggleMenu();}});
        window.addEventListener('resize',function(){if(btn.classList.contains('elementor-active'))syncStretch();});
      })(toggles[t]);
    }

    var links=document.querySelectorAll('a');
    for(var l=0;l<links.length;l++){
      var txt=(links[l].textContent||'').trim();
      if(txt&&!links[l].getAttribute('title'))links[l].setAttribute('title',txt);
    }
    ${elfsightSnippet}
    ${lottieSnippet}
  };
  if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',onReady);}else{onReady();}
})();
</script>`;
}

function optimizeHtml(html, relPath) {
  const canonicalUrl = getCanonicalUrl(relPath);
  const isHome = (relPath.replace(/\\/g, '/') === 'index.html');
  const bodyMatch = html.match(/<body[\s\S]*$/i);
  const bodyHtml = bodyMatch ? bodyMatch[0] : html;

  const hasCarousel = bodyHtml.includes('elementor-widget-image-carousel') || bodyHtml.includes('image-carousel.default');
  const hasLottie = bodyHtml.includes('elementor-widget-lottie') || bodyHtml.includes('lottie.default');
  const hasMaps = bodyHtml.includes('elementor-widget-google_maps') || bodyHtml.includes('google_maps.default');
  const hasLoop = bodyHtml.includes('elementor-loop-container');
  const hasWpBlocks = /\bclass=["'][^"']*\bwp-block-/i.test(bodyHtml);
  const hasElfsight = /elfsight-app-/i.test(bodyHtml);

  // 1. Limpeza de links e metadados mortos do WordPress
  html = html.replace(/<link[^>]+rel=["'](?:https:\/\/api\.w\.org\/|shortlink)["'][^>]*>\s*/gi, '');
  html = html.replace(/<link[^>]+type=["']application\/(?:json|text\/xml)\+oembed["'][^>]*>\s*/gi, '');
  html = html.replace(/<link[^>]+href=["'][^"']*\/wp-json\/[^"']*["'][^>]*>\s*/gi, '');
  html = html.replace(/<meta[^>]+name=["'](?:generator|ti-site-data)["'][^>]*>\s*/gi, '');
  html = html.replace(/<script>document\.createElement\(\s*"picture"\s*\);[\s\S]*?picturefill[\s\S]*?<\/script>\s*/gi, '');
  html = html.replace(/<script id=["']wp-emoji-settings["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
  html = html.replace(/<script type=["']module["'][^>]*>[\s\S]*?wp-emoji-loader\.min\.js[\s\S]*?<\/script>\s*/gi, '');
  html = html.replace(/<script type=["']speculationrules["']>[\s\S]*?<\/script>\s*/gi, '');
  // Remove resquícios mortos de plugins WP não utilizados (Smash Balloon AJAX/CSS e we-google-reviews CSS)
  html = html.replace(/<script[^>]*>\s*var\s+sbiajaxurl\s*=[\s\S]*?<\/script>\s*/gi, '');
  html = html.replace(/<link[^>]+(?:instagram-feed|we-google-reviews)[^>]*>\s*/gi, '');

  // 2. Canonical e OpenGraph absolutos
  html = html.replace(/<link\s+rel=["']canonical["']\s+href=["'][^"']*["']\s*\/?>/i, `<link rel="canonical" href="${canonicalUrl}" />`);
  html = html.replace(/<meta\s+property=["']og:url["']\s+content=["'][^"']*["']\s*\/?>/i, `<meta property="og:url" content="${canonicalUrl}" />`);

  // 3. Smart Deferred Loader para GTM (Pilar 2 - TBT zerado)
  const gtmMatch = html.match(/googletagmanager\.com\/gtm\.js\?id=(GTM-[A-Z0-9]+)/);
  const gtmId = gtmMatch ? gtmMatch[1] : (process.env.PUBLIC_GTM_ID || '');

  if (gtmId) {
    html = html.replace(
      /<!-- Google Tag Manager -->[\s\S]*?<!-- End Google Tag Manager -->/gi,
      `<!-- Google Tag Manager (Smart Deferred) -->
<script id="gtm-smart-deferred">
(function(){
  var gtmLoaded=false;
  function loadGtm(){
    if(gtmLoaded)return;
    gtmLoaded=true;
    (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
    new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
    j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
    'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
    })(window,document,'script','dataLayer','${gtmId}');
  }
  var evts=['scroll','touchstart','click','mousemove','keydown'];
  function onInteraction(){
    loadGtm();
    for(var k=0;k<evts.length;k++)window.removeEventListener(evts[k],onInteraction,{passive:true});
  }
  for(var k=0;k<evts.length;k++)window.addEventListener(evts[k],onInteraction,{passive:true});
  if('requestIdleCallback' in window){
    requestIdleCallback(function(){setTimeout(loadGtm,3500);});
  }else{
    setTimeout(loadGtm,3500);
  }
})();
</script>
<!-- End Google Tag Manager -->`
    );
  }

  // Idempotência: remover injeções antigas
  html = html.replace(/<style id=["']speed-index-killer["']>[\s\S]*?<\/style>\s*/gi, '');
  html = html.replace(/<style id=["']google-fonts-latin-css["']>[\s\S]*?<\/style>\s*/gi, '');
  html = html.replace(/<script id=["']site-runtime-js["']>[\s\S]*?<\/script>\s*/gi, '');

  // 4. CSS: Converte folhas de estilo secundárias para assíncronas (Pilar 3)
  const nonCriticalPatterns = [
    'swiper', 'image-carousel', 'google_maps', 'widget-social-icons',
    'widget-divider', 'widget-icon-list', 'instagram-feed', 'joinchat',
    'trustindex'
  ];

  html = html.replace(/<link\b([^>]*?)rel=["']stylesheet["']([^>]*?)\shref=["']([^"']+)["']([^>]*?)>/gi, (match, p1, p2, href, p3) => {
    const isNonCritical = nonCriticalPatterns.some(pat => href.includes(pat));
    if (isNonCritical) {
      return `<link rel="stylesheet" href="${href}" media="print" onload="this.media='all'" /><noscript><link rel="stylesheet" href="${href}" /></noscript>`;
    }
    return match;
  });

  // Remove Gutenberg CSS inútil se a página não possui blocos
  if (!hasWpBlocks) {
    html = html.replace(/<style id=["']global-styles-inline-css["']>[\s\S]*?<\/style>\s*/gi, '');
    html = html.replace(/<link[^>]+href=["'][^"']*block-library\/style\.min\.css[^"']*["'][^>]*>\s*/gi, '');
  }

  // 5. Injeção no topo do <head>: Speed Index Killer + Fontes WOFF2 inlined
  const speedIndexKiller = `<style id="speed-index-killer">.elementor-invisible{visibility:visible!important;opacity:1!important}.elementor-element{visibility:visible!important;opacity:1!important}</style>`;
  const fontsInlineCss = buildInlineFontsCss();

  html = html.replace(/<head>/i, `<head>\n${speedIndexKiller}\n${fontsInlineCss}`);

  // 6. Imagens: Converter URLs para .webp no HTML e otimizar Hero LCP
  html = html.replace(/((?:src|data-src)=["']\/wp-content\/uploads\/[^"']+\.)(?:png|jpg|jpeg)(["'])/gi, '$1webp$2');
  html = html.replace(/(srcset=["'][^"']*?\.)(?:png|jpg|jpeg)(\s+\d+[wx])/gi, '$1webp$2');

  // Hero LCP: eager + high priority
  let isFirstImg = true;
  html = html.replace(/<img\b([^>]*?)>/gi, (m, attrs) => {
    let newAttrs = attrs;
    if (isFirstImg && isHome) {
      isFirstImg = false;
      newAttrs = newAttrs.replace(/loading=["']lazy["']/gi, 'loading="eager"');
      if (!newAttrs.includes('fetchpriority=')) newAttrs += ' fetchpriority="high"';
      if (!newAttrs.includes('decoding=')) newAttrs += ' decoding="async"';
      return `<img ${newAttrs}>`;
    }
    if (!newAttrs.includes('loading=')) newAttrs += ' loading="lazy"';
    if (!newAttrs.includes('decoding=')) newAttrs += ' decoding="async"';
    return `<img ${newAttrs}>`;
  });

  // 6b. Google Maps iframe: incorporar o GMN oficial (Dra. Mariana Raiko - Moema) com loading="lazy" nativo
  const gmnEmbedUrl = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3656.0!2d-46.6546063!3d-23.6017592!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x94ce5b70276586b5%3A0x9a5b5e363becf388!2sDra.%20Mariana%20Raiko!5e0!3m2!1spt-BR!2sbr!4v1733320000000!5m2!1spt-BR!2sbr';
  html = html.replace(/<iframe\b([^>]*?)(?:\s+src=["'][^"']*maps\.google[^"']*["'])?([^>]*?)\s+data-we-map=["'][^"']+["']([^>]*?)>/gi, (m, p1, p2, p3) => {
    const rest = (p1 + p2 + p3).replace(/\s+src=["'][^"']*["']/gi, '');
    return `<iframe${rest} src="${gmnEmbedUrl}" data-we-map="${gmnEmbedUrl}" allowfullscreen="" referrerpolicy="no-referrer-when-downgrade">`;
  });

  // 7. Acessibilidade & Semântica (Pilar 7)
  // Remove role="list" de elementor-loop-container
  html = html.replace(/(class=["'][^"']*elementor-loop-container[^"']*["'][^>]*?)\s+role=["']list["']/gi, '$1');

  // Adiciona marco semântico role="main" se não houver <main>
  if (!/<main\b/i.test(html) && !/role=["']main["']/i.test(html)) {
    html = html.replace(/(<div\s+data-elementor-type=["'](?:single-page|wp-page|wp-post|archive)["'][^>]*?)(>)/i, '$1 role="main"$2');
  }

  // 8. Purga de scripts legados e injeção do site-runtime-js
  const unusedScriptPatterns = [
    /jquery\/jquery(?:\.min)?\.js/i,
    /jquery-migrate(?:\.min)?\.js/i,
    /wp-embed(?:\.min)?\.js/i,
    /webpack\.runtime(?:\.min)?\.js/i,
    /frontend-modules(?:\.min)?\.js/i,
    /frontend(?:\.min)?\.js/i,
    /smartmenus/i,
    /wp-consent-api/i
  ];

  html = html.replace(/<script\b[^>]*\ssrc=["']([^"']+)["'][^>]*><\/script>\s*/gi, (m, src) => {
    for (const pat of unusedScriptPatterns) {
      if (pat.test(src)) return '';
    }
    return m;
  });

  const hasWePsJs = html.includes('id="we-ps-js"');
  const runtimeScript = buildRuntimeScript({ hasLottie: hasLottie && !hasWePsJs, hasElfsight });
  html = html.replace(/<\/body>/i, `${runtimeScript}\n</body>`);

  return html;
}

function optimizeAllPages() {
  console.log('=== Executando Otimização Extrema de PageSpeed (Astro SSG) ===');
  
  // Assegura existência do .htaccess mandatório em public/
  const htaccessDest = path.join(PUBLIC_DIR, '.htaccess');
  const htaccessSrc = path.join(__dirname, '..', 'resources', '.htaccess');
  if (!fs.existsSync(htaccessDest) && fs.existsSync(htaccessSrc)) {
    fs.copyFileSync(htaccessSrc, htaccessDest);
    console.log('✓ Arquivo .htaccess copiado com sucesso para public/.htaccess');
  }

  const htmlFiles = walkHtmlFiles(SRC_HTML_DIR);
  let count = 0;

  for (const filePath of htmlFiles) {
    const relPath = path.relative(SRC_HTML_DIR, filePath);
    const original = fs.readFileSync(filePath, 'utf8');
    const optimized = optimizeHtml(original, relPath);

    if (optimized !== original) {
      fs.writeFileSync(filePath, optimized, 'utf8');
      count++;
    }

    const rootMirror = path.join(ROOT_DIR, relPath);
    if (fs.existsSync(rootMirror)) {
      const mirrorOrig = fs.readFileSync(rootMirror, 'utf8');
      if (mirrorOrig !== optimized) {
        fs.writeFileSync(rootMirror, optimized, 'utf8');
      }
    }
  }

  console.log(`✓ Otimização concluída: ${count}/${htmlFiles.length} páginas processadas.`);
}

if (require.main === module) {
  optimizeAllPages();
}

module.exports = { optimizeHtml, optimizeAllPages };
