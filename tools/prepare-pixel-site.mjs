import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const site = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appRootIndex = process.argv.indexOf('--app-root');
const app = path.resolve(appRootIndex >= 0 ? process.argv[appRootIndex + 1] : process.env.DG_APP_ROOT || path.resolve(site, '..'));
const metadataPath = path.join(app, 'developer-site/assets/images/pixel-vtubers/metadata.json');
const metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));
const featured = JSON.parse(fs.readFileSync(path.join(app, 'src/shared/featuredStreamers.json'), 'utf8'));
const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const copy = (source, target) => { fs.mkdirSync(path.dirname(target), {recursive:true}); fs.copyFileSync(source, target); };
for (const file of ['press-start-2p.ttf', 'press-start-2p-OFL.txt']) copy(path.join(app, 'src/renderer/public/fonts', file), path.join(site, 'assets/fonts', file));
copy(path.join(app, 'src/renderer/public/pixel-gremlin-mark.svg'), path.join(site, 'assets/pixel-gremlin.svg'));
const creators = featured.map(person => {
  copy(path.join(app, 'src/renderer/public/streamers', person.login + '.png'), path.join(site, 'assets/images/streamers', person.login + '.png'));
  const character = metadata.characters.find(character => character.twitchLogin === person.login);
  return {login:person.login, name:person.displayName, url:'https://www.twitch.tv/' + person.login,
    avatar:'assets/images/streamers/' + person.login + '.png', character:character?.id || null,
    animation:character?.animatedWebp || null, still:character?.staticPng || null};
});
const screenshotFiles = ['01-chaos-desktop.png','02-vtubers.png','03-character-editor.png','04-characters.png','05-chaos-settings.png','06-stream-overview.png','07-workshop.png','08-clockwork-desktop.png'];
const captions = ['gallery.chaos','gallery.vtubers','gallery.editor','gallery.characters','gallery.effects','gallery.stream','gallery.workshop','gallery.clockwork'];
const gallery = screenshotFiles.map((file, index) => {
  const images = {};
  for (const lang of ['en', 'uk', 'ru']) {
    const suffix = lang === 'en' ? '' : '-' + lang;
    const target = 'assets/media/pixel/' + lang + '/' + file;
    copy(path.join(app, 'output/steam-screenshots-vtubers-1920x1080-2026-11-04' + suffix, file), path.join(site, target));
    images[lang] = target;
  }
  return {game:'gremlins', caption:captions[index], images};
});
for (let index = 1; index <= 4; index++) gallery.push({game:'violet',caption:'gallery.violet' + index,images:{en:'assets/media/violet/screenshot-' + index + '.jpg',uk:'assets/media/violet/screenshot-' + index + '.jpg',ru:'assets/media/violet/screenshot-' + index + '.jpg'}});
fs.writeFileSync(path.join(site, 'assets/pixel-data.json'), JSON.stringify({creators, gallery}, null, 2) + '\n');
const icons = {
  arrow:'<path d="M2 7h9L7 3l2-2 7 7-7 7-2-2 4-4H2z"/>',
  heart:'<path d="M2 2h4v2h4V2h4v2h2v6h-2v2h-2v2h-2v2H6v-2H4v-2H2v-2H0V4h2z"/>',
  star:'<path d="M6 0h4v4h2v2h4v4h-4v2h-2v4H6v-4H4v-2H0V6h4V4h2z"/>',
  play:'<path d="M3 1h2v2h3v2h3v2h3v2h-3v2H8v2H5v2H3z"/>',
  window:'<path fill-rule="evenodd" d="M0 1h16v14H0zm2 4v8h12V5zm0-2h2V2H2z"/>',
  food:'<path d="M2 1h2v7H2zm4 0h2v7H6zM2 5h6v4H6v7H4V9H2zm9-4h3v15h-2V9h-2V3h1z"/>',
  jump:'<path d="M7 0h2v2h2v2h2v2h-3v6H6V6H3V4h2V2h2zM2 14h12v2H2z"/>',
};
const icon = name => `<svg class="px-icon" viewBox="0 0 16 16" aria-hidden="true">${icons[name] || icons.star}</svg>`;
const nav = [['home','01'],['games','02'],['gallery','03'],['streamers','04'],['links','05']].map(([name,number]) => `<a class="nav-item${name === 'home'?' active':''}" href="#${name}" data-page-target="${name}"><span class="nav-index">${number}</span><span data-i18n="nav.${name}">${name}</span></a>`).join('');
const creatorCards = creators.map(creator => `<a class="streamer-card" href="${escape(creator.url)}" target="_blank" rel="noopener noreferrer">
  <span class="streamer-avatar"><img src="${escape(creator.avatar)}" alt="" width="64" height="64" loading="lazy"></span>
  <span class="streamer-info"><b>${escape(creator.name)}</b><small>@${escape(creator.login)}</small></span><span class="streamer-arrow" aria-hidden="true">↗</span>
  <span class="streamer-preview" aria-hidden="true"><img src="${escape(creator.avatar)}" alt=""><span><small data-i18n="streamers.ours">our streamer</small><strong>${escape(creator.name)}</strong><em data-i18n="streamers.open">Open Twitch ↗</em></span></span>
</a>`).join('\n');
const links = [
  ['Steam','DG','https://store.steampowered.com/app/4981140/Desktop_Gremlins/','links.gremlins'],
  ['Steam','DV','https://store.steampowered.com/app/4925710/DR_VIOLETS_NIGHT_OFF/','links.violet'],
  ['Telegram','TG','https://t.me/CursorVerse','links.telegram'],
  ['Discord','DC','https://discord.gg/9agE2cnpJ7','links.discord'],
  ['Ko-fi','KF','https://ko-fi.com/shustov','links.support'],
  ['DonationAlerts','DA','https://www.donationalerts.com/r/shughost','links.support'],
].map(([name,mark,url,key])=>`<a class="community-link" href="${url}" target="_blank" rel="noopener noreferrer"><span class="link-mark">${mark}</span><span><strong>${name}</strong><small data-i18n="${key}"></small></span>${icon('arrow')}</a>`).join('');
const features = [['window','feature.desktop'],['heart','feature.ai'],['star','feature.stream'],['play','feature.create']].map(([name,key],index)=>`<article class="feature-card"><span class="feature-number">0${index+1}</span>${icon(name)}<h3 data-i18n="${key}.title"></h3><p data-i18n="${key}.body"></p></article>`).join('');
const lineup = metadata.characters.map(character=>`<img src="${character.animatedWebp}" data-still="${character.staticPng}" alt="${escape(character.name)}" width="128" height="128" loading="lazy">`).join('');

fs.writeFileSync(path.join(site, 'index.html'), `<!doctype html>
<html lang="uk"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#120c24"><meta name="description" content="ShuGhost: Desktop Gremlins, living desktop companions, Twitch integrations and indie games with character.">
<meta property="og:title" content="ShuGhost | Desktop Gremlins"><meta property="og:description" content="A little pixel chaos for your desktop. Meet the gremlins, explore the games and join our creators."><meta property="og:image" content="https://shughost.up.railway.app/assets/images/shughost-pixel-preview.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="https://shughost.up.railway.app/"><link rel="icon" href="assets/pixel-gremlin.svg" type="image/svg+xml">
<link rel="preload" href="assets/fonts/press-start-2p.ttf" as="font" type="font/ttf" crossorigin>
<link rel="stylesheet" href="assets/pixel-site.css?v=20261104"><script src="assets/pixel-site.js?v=20261104" defer></script>
<title>ShuGhost | Desktop Gremlins</title></head>
<body>
<a class="skip-link" href="#site-view" data-i18n="common.skip">До вмісту</a>
<div class="site-wrap">
<header class="site-header">
  <a class="brand" href="#home" data-page-target="home" aria-label="ShuGhost home"><img src="assets/pixel-gremlin.svg" width="40" height="40" alt=""><span><strong>ShuGhost<span class="brand-dot">.</span></strong><small data-i18n="brand.tag">INDIE GAMES / LITTLE WORLDS</small></span></a>
  <button class="mobile-nav-toggle pixel-button" type="button" data-mobile-nav aria-controls="main-navigation" aria-expanded="false" data-i18n="common.menu">Меню</button>
  <nav class="main-navigation" id="main-navigation" aria-label="Main navigation">${nav}</nav>
  <div class="language-switch" aria-label="Language"><button type="button" data-language="uk" aria-pressed="true">UA</button><button type="button" data-language="ru" aria-pressed="false">RU</button><button type="button" data-language="en" aria-pressed="false">EN</button></div>
</header>
<main id="site-view" tabindex="-1">
<section class="site-page" id="page-home" data-page="home" aria-labelledby="home-title">
  <div class="hero">
    <div class="hero-copy"><p class="eyebrow"><span class="status-dot"></span><span data-i18n="hero.eyebrow">НЕЗАЛЕЖНІ ІГРИ ВІД SHUGHOST</span></p>
      <h1 id="home-title"><span data-i18n="hero.title1">Твій стіл.</span><br><span class="pink-text" data-i18n="hero.title2">Наш хаос.</span><span class="title-cursor" aria-hidden="true">_</span></h1>
      <p class="hero-description" data-i18n="hero.description">Маленькі компаньйони з великим характером. Живуть поруч, реагують на тебе та перетворюють звичайний робочий стіл на власний маленький світ.</p>
      <div class="hero-actions"><a class="pixel-button primary" href="https://store.steampowered.com/app/4981140/Desktop_Gremlins/" target="_blank" rel="noopener noreferrer"><span data-i18n="common.steam">Відкрити у Steam</span>${icon('arrow')}</a><a class="pixel-button" href="#streamers" data-page-target="streamers"><span data-i18n="hero.meet">Знайомся з героями</span></a></div>
      <div class="hero-tags"><span>WINDOWS</span><span>TWITCH + OBS</span><span>STEAM WORKSHOP</span></div>
    </div>
    <div class="demo-window pixel-panel"><div class="window-bar"><span><i class="tiny-square"></i> desktop_gremlins.exe</span><span class="window-decoration" aria-hidden="true">_ □ ×</span></div>
      <div class="demo-stage" data-demo-stage><span class="scene-star star-one"></span><span class="scene-star star-two"></span><span class="scene-star star-three"></span><button class="scene-sky" type="button" data-sky-toggle data-i18n-aria="demo.sky" aria-label="Змінити день і ніч"></button>
        <div class="demo-bubble"><span class="bubble-label">LAURA_MIF</span><p data-demo-message data-i18n="demo.idle">Ну що, працюємо чи бешкетуємо?</p></div>
        <img class="demo-friend" src="assets/images/pixel-vtubers/nisemom-idle.webp" data-still="assets/images/pixel-vtubers/nisemom-idle.png" width="128" height="128" alt="Nisemom">
        <img class="demo-character" data-demo-character src="assets/images/pixel-vtubers/laura_mif-idle.webp" data-still="assets/images/pixel-vtubers/laura_mif-idle.png" width="256" height="256" alt="Laura_mif">
        <div class="scene-floor"></div><span class="demo-caption" data-i18n="demo.caption">СПРОБУЙ НАТИСНУТИ ↓</span>
      </div>
      <div class="demo-actions"><button type="button" data-demo-action="eat">${icon('food')}<span data-i18n="demo.feed">Пригостити</span></button><button type="button" data-demo-action="love">${icon('heart')}<span data-i18n="demo.pet">Погладити</span></button><button type="button" data-demo-action="jump">${icon('jump')}<span data-i18n="demo.jump">Стрибок</span></button></div>
    </div>
  </div>
  <div class="feature-ribbon"><span><b>01</b> DESKTOP BUDDIES</span><span><b>02</b> TWITCH INTERACTIONS</span><span><b>03</b> MAKE YOUR OWN</span><span class="ribbon-heart">${icon('heart')} MADE WITH CHARACTER</span></div>
  <section class="section-block"><div class="section-heading"><div><p class="eyebrow" data-i18n="home.featuresEyebrow">БІЛЬШЕ, НІЖ ПРОСТО СПРАЙТ</p><h2 data-i18n="home.featuresTitle">Маленький друг.<br>Багато можливостей.</h2></div><a class="text-link" href="#games" data-page-target="games"><span data-i18n="home.allGames">Усі ігри</span> ↗</a></div><div class="feature-grid">${features}</div></section>
  <section class="creators-invite pixel-panel"><div><p class="eyebrow" data-i18n="home.creatorsEyebrow">ЗІ СТРІМУ НА РОБОЧИЙ СТІЛ</p><h2 data-i18n="home.creatorsTitle">Знайомі обличчя.<br>Піксельний характер.</h2><p data-i18n="home.creatorsBody">Герої наших стрімерів уже оселилися в Desktop Gremlins. Знайди свого фаворита.</p><a class="pixel-button primary" href="#streamers" data-page-target="streamers"><span data-i18n="home.viewCreators">Наші стрімери</span>${icon('arrow')}</a></div><div class="character-lineup">${lineup}</div></section>
  <section class="about-strip"><span class="about-mark">S<span>G</span></span><div><h2 data-i18n="home.aboutTitle">Маленькі світи від одного розробника.</h2><p data-i18n="home.aboutBody">Я ShuGhost. Створюю інді-ігри з характером: від бешкетних мешканців робочого столу до тихих історій із незвичайними героями.</p></div><a class="text-link" href="#links" data-page-target="links"><span data-i18n="home.sayHello">Написати мені</span> ↗</a></section>
</section>
<section class="site-page" id="page-games" data-page="games" aria-labelledby="games-title" hidden>
  <div class="page-heading"><p class="eyebrow" data-i18n="games.eyebrow">ОБЕРИ СВІЙ МАЛЕНЬКИЙ СВІТ</p><h1 id="games-title" data-i18n="games.title">Ігри з характером.</h1><p data-i18n="games.intro">Різні історії. Один розробник. Знайди ту, що стане твоєю.</p></div>
  <article class="game-showcase pixel-panel"><div class="game-art"><img src="assets/images/desktop-gremlins-cover.png" width="600" height="900" alt="Desktop Gremlins cover"><span class="game-art-label">01 / DESKTOP COMPANION</span></div><div class="game-copy"><p class="eyebrow green-text" data-i18n="games.available">ДОСТУПНО У STEAM</p><h2>Desktop<br><span class="pink-text">Gremlins</span></h2><p data-i18n="games.gremlinsBody">Посели на робочому столі маленького друга. Доглядай за ним, спілкуйся голосом або в чаті, грай із друзями та дозволь глядачам Twitch долучитися до хаосу.</p><ul class="game-features"><li data-i18n="games.dg1">VTuber-персонажі та власні характери</li><li data-i18n="games.dg2">AI, голосове спілкування та кооп</li><li data-i18n="games.dg3">Twitch, OBS, ефекти та нагороди</li><li data-i18n="games.dg4">Редактор персонажів і Steam Workshop</li></ul><div class="game-actions"><a class="pixel-button primary" href="https://store.steampowered.com/app/4981140/Desktop_Gremlins/" target="_blank" rel="noopener noreferrer"><span data-i18n="common.steam">Відкрити у Steam</span>${icon('arrow')}</a><a class="pixel-button" href="#gallery" data-page-target="gallery" data-gallery-game="gremlins" data-i18n="games.screenshots">Скріншоти</a></div><div class="game-tags"><span>WINDOWS</span><span>SINGLE PLAYER + CO-OP</span></div></div></article>
  <article class="game-showcase violet-showcase pixel-panel"><div class="game-art"><img src="assets/images/dr-violet-cover.png" width="600" height="900" alt="Dr. Violet’s Night Off cover" loading="lazy"><span class="game-art-label">02 / CHARACTER STORY</span></div><div class="game-copy"><p class="eyebrow" data-i18n="games.anotherWorld">ІНША СТОРОНА SHUGHOST</p><h2>Dr. Violet’s<br><span class="lavender-text">Night Off</span></h2><p data-i18n="games.violetBody">Незвичайний тихий вечір із докторкою Вайолет. Спілкуйся, спостерігай за реакціями та відкривай атмосферну історію, зосереджену на персонажі.</p><ul class="game-features"><li data-i18n="games.dv1">Інтерактивна героїня</li><li data-i18n="games.dv2">Атмосфера й особисті розмови</li><li data-i18n="games.dv3">Невелика історія для ПК</li></ul><div class="game-actions"><a class="pixel-button lavender-button" href="https://store.steampowered.com/app/4925710/DR_VIOLETS_NIGHT_OFF/" target="_blank" rel="noopener noreferrer"><span data-i18n="common.steam">Відкрити у Steam</span>${icon('arrow')}</a><a class="pixel-button" href="#gallery" data-page-target="gallery" data-gallery-game="violet" data-i18n="games.screenshots">Скріншоти</a></div></div></article>
  <section class="section-block news-section"><div class="section-heading"><div><p class="eyebrow">FROM STEAM</p><h2 data-i18n="news.title">Що нового?</h2></div><div class="filter-group" data-news-filters><button type="button" class="active" data-news-app="4981140" aria-pressed="true">Desktop Gremlins</button><button type="button" data-news-app="4925710" aria-pressed="false">Dr. Violet</button></div></div><div class="news-grid" data-news-list aria-live="polite"><p class="empty-state" data-i18n="news.loading">Завантажуємо новини Steam…</p></div><a class="text-link" data-news-all href="https://store.steampowered.com/news/app/4981140" target="_blank" rel="noopener noreferrer"><span data-i18n="news.all">Усі новини у Steam</span> ↗</a></section>
</section>
<section class="site-page" id="page-gallery" data-page="gallery" aria-labelledby="gallery-title" hidden>
  <div class="page-heading"><p class="eyebrow" data-i18n="gallery.eyebrow">ПОГЛЯНЬ БЛИЖЧЕ</p><h1 id="gallery-title" data-i18n="gallery.title">Усе в деталях.</h1><p data-i18n="gallery.intro">Справжні кадри з ігор. Натисни на зображення, щоб роздивитися його.</p></div><div class="gallery-toolbar"><div class="filter-group"><button type="button" class="active" data-gallery-filter="gremlins" aria-pressed="true">Desktop Gremlins</button><button type="button" data-gallery-filter="violet" aria-pressed="false">Dr. Violet</button></div><span class="small-label" data-gallery-count></span></div><div class="gallery-grid" data-gallery-grid></div>
</section>
<section class="site-page" id="page-streamers" data-page="streamers" aria-labelledby="streamers-title" hidden>
  <div class="page-heading streamer-heading"><div><p class="eyebrow" data-i18n="streamers.eyebrow">НАША ПІКСЕЛЬНА КОМПАНІЯ</p><h1 id="streamers-title" data-i18n="streamers.title">Зі стріму.<br>Прямо до тебе.</h1><p data-i18n="streamers.intro">Стрімери, яких можна знайти в програмі. Знайомся, відкривай канали та обирай улюбленого компаньйона.</p></div><div class="roster-count"><strong>${creators.length.toString().padStart(2,'0')}</strong><span data-i18n="streamers.count">СТРІМЕРІВ У ПРОГРАМІ</span></div></div>
  <div class="streamer-grid">${creatorCards}</div>
</section>
<section class="site-page" id="page-links" data-page="links" aria-labelledby="links-title" hidden>
  <div class="page-heading"><p class="eyebrow" data-i18n="links.eyebrow">ЗАЛИШАЙМОСЯ НА ЗВ’ЯЗКУ</p><h1 id="links-title" data-i18n="links.title">Далі буде.</h1><p data-i18n="links.intro">Новини, спільнота, співпраця або просто кілька слів про твоїх гремлінів.</p></div><div class="contact-layout"><section class="contact-card pixel-panel"><span class="contact-symbol">${icon('heart')}</span><p class="eyebrow">SAY HELLO</p><h2 data-i18n="links.contactTitle">Є ідея?<br>Напиши мені.</h2><a class="email-link" href="mailto:shughostcom@gmail.com">shughostcom@gmail.com</a><p data-i18n="links.contactBody">Для співпраці зі стрімерами, оглядів ігор, відгуків та робочих питань.</p><div class="contact-sprite"><img src="assets/images/pixel-vtubers/akita_osi-idle.webp" data-still="assets/images/pixel-vtubers/akita_osi-idle.png" alt="Akita_osi" width="160" height="160" loading="lazy"></div></section><div class="community-links">${links}</div></div><section class="review-banner"><div><h2 data-i18n="links.reviewTitle">Твої враження мають значення.</h2><p data-i18n="links.reviewBody">Граєш у Desktop Gremlins? Чесний відгук у Steam допомагає мені зрозуміти, що вдалося і що ще треба покращити.</p></div><a class="pixel-button primary" href="https://store.steampowered.com/app/4981140/#app_reviews_hash" target="_blank" rel="noopener noreferrer"><span data-i18n="links.reviewCta">Залишити відгук</span>${icon('heart')}</a></section>
</section>
</main>
<footer class="site-footer"><a class="footer-brand" href="#home" data-page-target="home">ShuGhost<span>.</span></a><p>© <span data-year>2026</span> ShuGhost. <span data-i18n="footer.made">Маленькі світи з характером.</span></p><div class="visitor-stats" aria-label="Visitor statistics" hidden><span class="status-dot"></span><span data-visitor-online>0</span><span data-i18n="footer.online">онлайн</span><span class="footer-divider">/</span><span data-visitor-total>0</span><span data-i18n="footer.visits">відвідувань</span></div><a href="privacy.html" data-i18n="footer.privacy">Конфіденційність</a><a class="footer-top" href="#" data-back-top aria-label="Back to top">↑</a></footer>
</div>
<dialog class="image-dialog" data-image-dialog aria-label="Screenshot viewer"><div class="image-dialog-toolbar"><span data-image-caption></span><button type="button" data-image-close data-i18n-aria="gallery.close" aria-label="Закрити">×</button></div><img data-image-preview alt=""><div class="image-dialog-navigation"><button type="button" data-image-previous data-i18n-aria="gallery.previous" aria-label="Попереднє">←</button><span data-image-counter></span><button type="button" data-image-next data-i18n-aria="gallery.next" aria-label="Наступне">→</button></div></dialog>
<noscript><p class="noscript-note">JavaScript is needed for language switching, galleries and the animated demo. Visit <a href="https://store.steampowered.com/app/4981140/">Desktop Gremlins on Steam</a>.</p></noscript>
</body></html>\n`);
console.log('Prepared pixel website: ' + creators.length + ' current streamers, ' + metadata.characters.length + ' original animated VTubers, ' + gallery.length + ' gallery entries in three languages.');
const index = fs.readFileSync(path.join(site, 'index.html'), 'utf8');
const header = index.match(/<header class="site-header">[\s\S]*?<\/header>/)[0].replace(/href="#/g, 'href="index.html#');
const privacySections = ['overview','storage','counter','external','media','contact'].map(section => `<section><h2 data-i18n="privacy.${section}Title"></h2><p><span data-i18n="privacy.${section}Body"></span>${section === 'contact' ? ' <a href="mailto:shughostcom@gmail.com">shughostcom@gmail.com</a>.' : ''}</p></section>`).join('');
fs.writeFileSync(path.join(site, 'privacy.html'), `<!doctype html><html lang="uk"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#120c24"><meta name="description" content="Privacy information for the ShuGhost website."><title>Privacy | ShuGhost</title><link rel="icon" href="assets/pixel-gremlin.svg" type="image/svg+xml"><link rel="stylesheet" href="assets/pixel-site.css?v=20261104"><script src="assets/pixel-site.js?v=20261104" defer></script></head><body data-page-kind="privacy"><a class="skip-link" href="#site-view" data-i18n="common.skip">До вмісту</a><div class="site-wrap">${header}<main id="site-view" class="legal-main" tabindex="-1"><a class="text-link" href="index.html#home">← <span data-i18n="privacy.back">На головну</span></a><div class="page-heading"><p class="eyebrow" data-i18n="privacy.eyebrow"></p><h1 data-i18n="privacy.title">Конфіденційність</h1><p class="legal-updated" data-i18n="privacy.updated"></p></div><article class="legal-copy">${privacySections}</article></main><footer class="site-footer"><a class="footer-brand" href="index.html#home">ShuGhost<span>.</span></a><p>© <span data-year>2026</span> ShuGhost. <span data-i18n="footer.made"></span></p><a href="index.html#home" data-i18n="privacy.back">На головну</a></footer></div></body></html>\n`);
