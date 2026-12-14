import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const site = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appRootIndex = process.argv.indexOf('--app-root');
const app = path.resolve(appRootIndex >= 0 ? process.argv[appRootIndex + 1] : process.env.DG_APP_ROOT || path.resolve(site, '..'));
const metadataPath = path.join(app, 'developer-site/assets/images/pixel-vtubers/metadata.json');
const metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));
const featured = JSON.parse(fs.readFileSync(path.join(app, 'src/shared/featuredStreamers.json'), 'utf8'));
const copy = (source, target) => { fs.mkdirSync(path.dirname(target), {recursive:true}); fs.copyFileSync(source, target); };
for (const file of ['press-start-2p.ttf', 'press-start-2p-OFL.txt']) copy(path.join(app, 'src/renderer/public/fonts', file), path.join(site, 'assets/fonts', file));
copy(path.join(app, 'src/renderer/public/pixel-gremlin-mark.svg'), path.join(site, 'assets/pixel-gremlin.svg'));
const catalogPath = path.join(site, 'assets/pixel-data.json');
const current = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
const creators = featured.map(person => {
  copy(path.join(app, 'src/renderer/public/streamers', person.login + '.png'), path.join(site, 'assets/images/streamers', person.login + '.png'));
  const character = metadata.characters.find(character => character.twitchLogin === person.login);
  const saved = current.creators.find(creator => creator.login === person.login);
  const animation = character?.animatedGif || character?.animatedWebp || saved?.animation || null;
  const still = character?.staticPng || saved?.still || null;
  return {login:person.login, name:person.displayName, url:'https://www.twitch.tv/' + person.login + (person.about ? '/about' : ''),
    avatar:'assets/images/streamers/' + person.login + '.png', character:character?.id || saved?.character || null,
    animation, still};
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
fs.writeFileSync(catalogPath, JSON.stringify({ creators, gallery, characters: current.characters }, null, 2) + '\n');
