(() => {
  'use strict';
  const languages = ['uk','ru','en'];
  const pages = ['home','games','characters','streamers','commissions','links','account','messages'];
  const storeCopy = {
    uk: {
      'nav.characters': 'Персонажі', 'nav.games': 'Гра', 'home.allGames': 'Про гру',
      'hero.description': 'Посели гремлінів на робочому столі. Годуй їх, прикрашай екран і вирішуй, скільки хаосу їм дозволити.',
      'hero.meet': 'Переглянути персонажів', 'home.featuresTitle': 'Що вміє гремлін',
      'store.subtitle': 'Піксельний компаньйон для Windows', 'store.demoTitle': 'Пограй із гремліном',
      'store.demoBody': 'Пригости Satu_ris, погладь її або запропонуй їй підстрибнути.',
      'games.title': 'Гра', 'games.intro': 'Дізнайся, що можна робити у Desktop Gremlins.',
      'games.castArt': 'MsVulpes, Рей Аянамі й LucaVtuber',
      'gallery.title': 'Скріншоти', 'gallery.intro': 'Кадри з Desktop Gremlins. Натисни на зображення, щоб збільшити його.',
      'characters.featured': 'Знайомся з гремлінами', 'characters.all': 'Усі персонажі',
      'characters.game': 'Персонажі гри', 'characters.creator': 'VTuber', 'characters.intro': 'Персонажі гри й піксельні компаньйони, створені разом із VTuber-авторами.',
      'characters.rei.name': 'Рей Аянамі', 'characters.rei.bio': 'Спокійна й уважна до дрібниць. Любить тихо спостерігати за тим, що відбувається поруч.',
      'characters.slime.name': 'Слизень', 'characters.slime.bio': 'Маленький синій гремлін, з якого можна почати знайомство з грою.',
      'characters.msvulpes.bio': 'Добра лисиця із зухвалим почуттям гумору та слабкістю до кислих мармеладок.',
      'characters.lucavtuber.bio': 'Весела піксельна художниця, яка приносить із собою планшет і пензлик.',
      'characters.unavailable': 'Не вдалося завантажити персонажів.',
    },
    ru: {
      'nav.characters': 'Персонажи', 'nav.games': 'Игра', 'home.allGames': 'Об игре',
      'hero.description': 'Посели гремлинов на рабочем столе. Корми их, украшай экран и решай, сколько хаоса им позволить.',
      'hero.meet': 'Посмотреть персонажей', 'home.featuresTitle': 'Что умеет гремлин',
      'store.subtitle': 'Пиксельный компаньон для Windows', 'store.demoTitle': 'Поиграй с гремлином',
      'store.demoBody': 'Угости Satu_ris, погладь её или предложи ей подпрыгнуть.',
      'games.title': 'Игра', 'games.intro': 'Узнай, что можно делать в Desktop Gremlins.',
      'games.castArt': 'MsVulpes, Рей Аянами и LucaVtuber',
      'gallery.title': 'Скриншоты', 'gallery.intro': 'Кадры из Desktop Gremlins. Нажми на изображение, чтобы увеличить его.',
      'characters.featured': 'Знакомься с гремлинами', 'characters.all': 'Все персонажи',
      'characters.game': 'Персонажи игры', 'characters.creator': 'VTuber', 'characters.intro': 'Персонажи игры и пиксельные компаньоны, созданные вместе с VTuber-авторами.',
      'characters.rei.name': 'Рей Аянами', 'characters.rei.bio': 'Спокойная и внимательная к мелочам. Любит тихо наблюдать за тем, что происходит рядом.',
      'characters.slime.name': 'Слизень', 'characters.slime.bio': 'Маленький синий гремлин, с которого можно начать знакомство с игрой.',
      'characters.msvulpes.bio': 'Добрая лиса с дерзким чувством юмора и слабостью к кислым мармеладкам.',
      'characters.lucavtuber.bio': 'Весёлая пиксельная художница, которая приносит с собой планшет и кисточку.',
      'characters.unavailable': 'Не удалось загрузить персонажей.',
    },
    en: {
      'nav.characters': 'Characters', 'nav.games': 'Game', 'home.allGames': 'About the game',
      'hero.description': 'Give your gremlins a home on your desktop. Feed them, decorate their space, and decide how much chaos to allow.',
      'hero.meet': 'Browse characters', 'home.featuresTitle': 'What your gremlins can do',
      'store.subtitle': 'A pixel companion for Windows', 'store.demoTitle': 'Play with a gremlin',
      'store.demoBody': 'Give Satu_ris a treat, pet her, or see her jump.',
      'games.title': 'The game', 'games.intro': 'Explore what you can do in Desktop Gremlins.',
      'games.castArt': 'MsVulpes, Rei Ayanami and LucaVtuber',
      'gallery.title': 'Screenshots', 'gallery.intro': 'Scenes from Desktop Gremlins. Select an image to enlarge it.',
      'characters.featured': 'Meet the gremlins', 'characters.all': 'All characters',
      'characters.game': 'In-game characters', 'characters.creator': 'VTuber', 'characters.intro': 'In-game characters and pixel companions made with VTuber creators.',
      'characters.rei.name': 'Rei Ayanami', 'characters.rei.bio': 'Quiet and detail-oriented. She likes watching what happens around her.',
      'characters.slime.name': 'Slime', 'characters.slime.bio': 'A little blue gremlin and a friendly first companion.',
      'characters.msvulpes.bio': 'A kind fox with a cheeky sense of humor and a soft spot for sour gummies.',
      'characters.lucavtuber.bio': 'A cheerful pixel artist who brings her drawing tablet and brush.',
      'characters.unavailable': 'Could not load the characters.',
    },
  };
  const copy = {
    uk: {
      'common.skip':'До вмісту','common.menu':'Меню','common.steam':'Відкрити у Steam','brand.tag':'INDIE GAMES / LITTLE WORLDS',
      'nav.home':'Головна','nav.games':'Ігри','nav.gallery':'Галерея','nav.streamers':'Стрімери','nav.links':'Контакти',
      'hero.eyebrow':'НЕЗАЛЕЖНІ ІГРИ ВІД SHUGHOST','hero.title1':'Твій стіл.','hero.title2':'Наш хаос.',
      'hero.description':'Маленькі компаньйони з великим характером. Живуть поруч, реагують на тебе та перетворюють звичайний робочий стіл на власний маленький світ.',
      'hero.meet':'Знайомся з героями','demo.sky':'Змінити день і ніч','demo.idle':'Ну що, працюємо чи бешкетуємо?','demo.caption':'МІНІДЕМО • СПРОБУЙ НАТИСНУТИ ↓','demo.feed':'Пригостити','demo.pet':'Погладити','demo.jump':'Стрибок',
      'demo.eatReply':'Морозиво? Оце я розумію турботу!','demo.loveReply':'Добре, ще одне погладжування…','demo.jumpReply':'Хоп! Я просто перевіряла гравітацію.',
      'home.featuresEyebrow':'БІЛЬШЕ, НІЖ ПРОСТО СПРАЙТ','home.featuresTitle':'Маленький друг.\nБагато можливостей.','home.allGames':'Усі ігри',
      'feature.desktop.title':'Твій компаньйон','feature.desktop.body':'Годуй, гладь, обирай характер і налаштовуй, де гулятиме твій гремлін.',
      'feature.ai.title':'Є про що поговорити','feature.ai.body':'Спілкуйся в чаті або голосом. Підключай AI чи користуйся готовими репліками.',
      'feature.stream.title':'Стрім стає живішим','feature.stream.body':'Twitch, OBS і нагороди каналу. Глядачі теж можуть долучитися до пригод.',
      'feature.create.title':'Створи щось своє','feature.create.body':'Малюй персонажів, додавай анімації та ділися роботами у Steam Workshop.',
      'home.creatorsEyebrow':'ЗІ СТРІМУ НА РОБОЧИЙ СТІЛ','home.creatorsTitle':'Знайомі обличчя.\nПіксельний характер.','home.creatorsBody':'Герої наших стрімерів уже оселилися в Desktop Gremlins. Знайди свого фаворита.','home.viewCreators':'Наші стрімери',
      'home.aboutTitle':'Маленькі світи від одного розробника.','home.aboutBody':'Я ShuGhost. Створюю інді-ігри з характером: від бешкетних мешканців робочого столу до тихих історій із незвичайними героями.','home.sayHello':'Написати мені',
      'games.eyebrow':'ОБЕРИ СВІЙ МАЛЕНЬКИЙ СВІТ','games.title':'Ігри з характером.','games.intro':'Різні історії. Один розробник. Знайди ту, що стане твоєю.','games.available':'ДОСТУПНО У STEAM',
      'games.gremlinsBody':'Посели на робочому столі маленького друга. Доглядай за ним, спілкуйся голосом або в чаті, грай із друзями та дозволь глядачам Twitch долучитися до хаосу.',
      'games.dg1':'VTuber-персонажі та власні характери','games.dg2':'AI, голосове спілкування та кооп','games.dg3':'Twitch, OBS, ефекти та нагороди','games.dg4':'Редактор персонажів і Steam Workshop','games.screenshots':'Скріншоти',
      'news.title':'Що нового?','news.loading':'Завантажуємо новини Steam…','news.empty':'Новини можна прочитати безпосередньо у Steam.','news.read':'Читати оновлення','news.all':'Усі новини у Steam',
      'gallery.eyebrow':'ПОГЛЯНЬ БЛИЖЧЕ','gallery.title':'Усе в деталях.','gallery.intro':'Справжні кадри з ігор. Натисни на зображення, щоб роздивитися його.','gallery.count':'кадрів','gallery.close':'Закрити зображення','gallery.previous':'Попереднє зображення','gallery.next':'Наступне зображення',
      'gallery.chaos':'Хаос на робочому столі','gallery.vtubers':'VTuber-персонажі','gallery.editor':'Редактор персонажів','gallery.characters':'Колекція гремлінів','gallery.effects':'Налаштування хаосу','gallery.stream':'Інструменти стрімера','gallery.workshop':'Steam Workshop','gallery.clockwork':'Годинниковий сон',
      'streamers.eyebrow':'НАША ПІКСЕЛЬНА КОМПАНІЯ','streamers.title':'Зі стріму.\nПрямо до тебе.','streamers.intro':'Знайомся зі стрімерами та їхніми гремлінами. Відкривай Twitch-канали й обирай улюбленого компаньйона.','streamers.count':'ПЕРСОНАЖІВ У ГРІ','streamers.character':'Є В ГРІ','streamers.partners':'Партнери проєкту',
      'collab.jump':'Для стрімерів',
      'collab.title':'Твій гремлін у Desktop Gremlins',
      'collab.intro':'Я створюю персонального піксельного персонажа для кожного стрімера, з яким співпрацюю. Твої глядачі зможуть поселити його на своєму робочому столі. Умови діють для давніх і нових партнерів.',
      'collab.terms':'Умови співпраці',
      'collab.twitchTitle':'Посилання у Twitch',
      'collab.twitchBody':'Додай посилання на Desktop Gremlins до опису каналу. Текст або банер можна оформити у своєму стилі.',
      'collab.twitchExample':'«Хочеш, щоб мій гремлін бігав твоїм робочим столом? Тисни сюди!»',
      'collab.repostTitle':'Репост у Telegram',
      'collab.repostBody':'Коли я опублікую допис про твого готового гремліна, поділися ним у своєму Telegram-каналі. Так ти допоможеш розповісти про гру своїй аудиторії.',
      'collab.integration':'До інтеграції Twitch додаю стрімерів, чиї персональні гремліни вже готові.',
      'collab.steam':'Коли Steam відкриє для гри картки та Крамницю очок, хочу випустити картки, фони й аватарки з персонажами наших стрімерів.',
      'collab.contact':'Написати про співпрацю',
      'collab.priorityTitle':'Пріоритет у черзі',
      'collab.priorityBody':'Підтримка проєкту через Dalink дає змогу домовитися про пріоритет у черзі. Суму обираєш самостійно. Напиши мені, щоб узгодити терміни.',
      'collab.support':'Підтримати через Dalink',
      'links.eyebrow':'ЗАЛИШАЙМОСЯ НА ЗВ’ЯЗКУ','links.title':'Далі буде.','links.intro':'Новини, спільнота, співпраця або просто кілька слів про твоїх гремлінів.','links.contactTitle':'Є ідея?\nНапиши мені.','links.contactBody':'Для співпраці зі стрімерами, оглядів ігор, відгуків та робочих питань.',
      'links.gremlins':'Сторінка Desktop Gremlins','links.telegram':'Новини й життя проєкту','links.discord':'Знайомся зі спільнотою','links.support':'Підтримати розробника','links.reviewTitle':'Твої враження мають значення.','links.reviewBody':'Граєш у Desktop Gremlins? Чесний відгук у Steam допомагає мені зрозуміти, що вдалося і що ще треба покращити.','links.reviewCta':'Залишити відгук',
      'footer.made':'Маленькі світи з характером.','footer.privacy':'Конфіденційність','footer.online':'онлайн','footer.visits':'відвідувань',
      'privacy.back':'На головну','privacy.eyebrow':'ПРО САЙТ І ТВОЇ ДАНІ','privacy.title':'Конфіденційність','privacy.updated':'Оновлено 4 листопада 2026 року',
      'privacy.overviewTitle':'Загальна інформація','privacy.overviewBody':'Ця сторінка пояснює, які дані використовує сайт ShuGhost. На сайті немає реєстрації, власних платежів або форм, що збирають особисті профілі.',
      'privacy.storageTitle':'Налаштування браузера','privacy.storageBody':'Вибрана мова зберігається в локальному сховищі браузера. Для лічильника відвідувань використовується випадковий ідентифікатор поточної вкладки в sessionStorage. Ці дані можна прибрати через налаштування браузера.',
      'privacy.counterTitle':'Лічильник відвідувань','privacy.counterBody':'Сервер рахує активні вкладки та загальну кількість відвідувань. Загальний підсумок зберігається без імен або акаунтів. IP-адреса запиту використовується тимчасово в оперативній пам’яті для обмеження зловживань і повторного підрахунку відвідувань.',
      'privacy.externalTitle':'Зовнішні сервіси','privacy.externalBody':'Посилання на Steam, Twitch, Telegram, Discord, Ko-fi, Dalink та електронну пошту відкривають сторонні сервіси. Їхні власні правила застосовуються після переходу. Покупки, платежі та повернення гри обробляє Steam; сайт не отримує платіжних даних.',
      'privacy.mediaTitle':'Зображення та новини','privacy.mediaBody':'Зображення й анімації на сайті завантажуються з нашого сервера. Розділ новин отримує публічні оголошення Steam через сервер сайту. Імена стрімерів ведуть на їхні відкриті канали Twitch.',
      'privacy.contactTitle':'Питання щодо даних','privacy.contactBody':'Із запитаннями про сайт, дані або співпрацю пишіть на',
    },
    ru: {
      'common.skip':'К содержимому','common.menu':'Меню','common.steam':'Открыть в Steam','brand.tag':'INDIE GAMES / LITTLE WORLDS',
      'nav.home':'Главная','nav.games':'Игры','nav.gallery':'Галерея','nav.streamers':'Стримеры','nav.links':'Контакты',
      'hero.eyebrow':'НЕЗАВИСИМЫЕ ИГРЫ ОТ SHUGHOST','hero.title1':'Твой стол.','hero.title2':'Наш хаос.',
      'hero.description':'Маленькие компаньоны с большим характером. Живут рядом, реагируют на тебя и превращают обычный рабочий стол в собственный маленький мир.',
      'hero.meet':'Знакомься с героями','demo.sky':'Сменить день и ночь','demo.idle':'Ну что, работаем или шалим?','demo.caption':'МИНИ-ДЕМО • ПОПРОБУЙ НАЖАТЬ ↓','demo.feed':'Угостить','demo.pet':'Погладить','demo.jump':'Прыжок',
      'demo.eatReply':'Мороженое? Вот это я понимаю заботу!','demo.loveReply':'Ладно, ещё одно поглаживание…','demo.jumpReply':'Хоп! Я просто проверяла гравитацию.',
      'home.featuresEyebrow':'БОЛЬШЕ, ЧЕМ ПРОСТО СПРАЙТ','home.featuresTitle':'Маленький друг.\nМного возможностей.','home.allGames':'Все игры',
      'feature.desktop.title':'Твой компаньон','feature.desktop.body':'Корми, гладь, выбирай характер и настраивай, где будет гулять твой гремлин.',
      'feature.ai.title':'Есть о чём поговорить','feature.ai.body':'Общайся в чате или голосом. Подключай AI или пользуйся готовыми репликами.',
      'feature.stream.title':'Стрим становится живее','feature.stream.body':'Twitch, OBS и награды канала. Зрители тоже могут присоединиться к приключениям.',
      'feature.create.title':'Создай что-то своё','feature.create.body':'Рисуй персонажей, добавляй анимации и делись работами в Steam Workshop.',
      'home.creatorsEyebrow':'СО СТРИМА НА РАБОЧИЙ СТОЛ','home.creatorsTitle':'Знакомые лица.\nПиксельный характер.','home.creatorsBody':'Герои наших стримеров уже поселились в Desktop Gremlins. Найди своего фаворита.','home.viewCreators':'Наши стримеры',
      'home.aboutTitle':'Маленькие миры от одного разработчика.','home.aboutBody':'Я ShuGhost. Создаю инди-игры с характером: от озорных жителей рабочего стола до тихих историй с необычными героями.','home.sayHello':'Написать мне',
      'games.eyebrow':'ВЫБЕРИ СВОЙ МАЛЕНЬКИЙ МИР','games.title':'Игры с характером.','games.intro':'Разные истории. Один разработчик. Найди ту, что станет твоей.','games.available':'ДОСТУПНО В STEAM',
      'games.gremlinsBody':'Посели на рабочем столе маленького друга. Заботься о нём, общайся голосом или в чате, играй с друзьями и позволь зрителям Twitch присоединиться к хаосу.',
      'games.dg1':'VTuber-персонажи и собственные характеры','games.dg2':'AI, голосовое общение и кооп','games.dg3':'Twitch, OBS, эффекты и награды','games.dg4':'Редактор персонажей и Steam Workshop','games.screenshots':'Скриншоты',
      'news.title':'Что нового?','news.loading':'Загружаем новости Steam…','news.empty':'Новости можно прочитать непосредственно в Steam.','news.read':'Читать обновление','news.all':'Все новости в Steam',
      'gallery.eyebrow':'ПОСМОТРИ БЛИЖЕ','gallery.title':'Всё в деталях.','gallery.intro':'Настоящие кадры из игр. Нажми на изображение, чтобы рассмотреть его.','gallery.count':'кадров','gallery.close':'Закрыть изображение','gallery.previous':'Предыдущее изображение','gallery.next':'Следующее изображение',
      'gallery.chaos':'Хаос на рабочем столе','gallery.vtubers':'VTuber-персонажи','gallery.editor':'Редактор персонажей','gallery.characters':'Коллекция гремлинов','gallery.effects':'Настройки хаоса','gallery.stream':'Инструменты стримера','gallery.workshop':'Steam Workshop','gallery.clockwork':'Часовой сон',
      'streamers.eyebrow':'НАША ПИКСЕЛЬНАЯ КОМПАНИЯ','streamers.title':'Со стрима.\nПрямо к тебе.','streamers.intro':'Знакомься со стримерами и их гремлинами. Открывай каналы на Twitch и выбирай любимого компаньона.','streamers.count':'ПЕРСОНАЖЕЙ В ИГРЕ','streamers.character':'ЕСТЬ В ИГРЕ','streamers.partners':'Партнёры проекта',
      'collab.jump':'Для стримеров',
      'collab.title':'Твой гремлин в Desktop Gremlins',
      'collab.intro':'Я создаю персонального пиксельного персонажа для каждого стримера, с которым сотрудничаю. Твои зрители смогут поселить его на своём рабочем столе. Условия действуют для давних и новых партнёров.',
      'collab.terms':'Условия сотрудничества',
      'collab.twitchTitle':'Ссылка на Twitch',
      'collab.twitchBody':'Добавь ссылку на Desktop Gremlins в описание своего Twitch-канала. Текст или баннер можно оформить в своём стиле.',
      'collab.twitchExample':'«Хочешь, чтобы мой гремлин бегал по твоему рабочему столу? Жми сюда!»',
      'collab.repostTitle':'Репост в Telegram',
      'collab.repostBody':'Когда я опубликую пост о твоём готовом гремлине, поделись им в своём Telegram-канале. Так ты поможешь рассказать об игре своей аудитории.',
      'collab.integration':'В интеграцию Twitch добавляю стримеров, чьи персональные гремлины уже готовы.',
      'collab.steam':'Когда Steam откроет для игры карточки и Магазин очков, я хочу выпустить карточки, фоны и аватарки с персонажами наших стримеров.',
      'collab.contact':'Написать о сотрудничестве',
      'collab.priorityTitle':'Приоритет в очереди',
      'collab.priorityBody':'Поддержка проекта через Dalink даёт возможность договориться о приоритете в очереди. Сумму выбираешь сам. Напиши мне, чтобы согласовать сроки.',
      'collab.support':'Поддержать через Dalink',
      'links.eyebrow':'ОСТАНЕМСЯ НА СВЯЗИ','links.title':'Продолжение следует.','links.intro':'Новости, сообщество, сотрудничество или просто несколько слов о твоих гремлинах.','links.contactTitle':'Есть идея?\nНапиши мне.','links.contactBody':'Для сотрудничества со стримерами, обзоров игр, отзывов и рабочих вопросов.',
      'links.gremlins':'Страница Desktop Gremlins','links.telegram':'Новости и жизнь проекта','links.discord':'Знакомься с сообществом','links.support':'Поддержать разработчика','links.reviewTitle':'Твои впечатления имеют значение.','links.reviewBody':'Играешь в Desktop Gremlins? Честный отзыв в Steam помогает мне понять, что получилось и что ещё нужно улучшить.','links.reviewCta':'Оставить отзыв',
      'footer.made':'Маленькие миры с характером.','footer.privacy':'Конфиденциальность','footer.online':'онлайн','footer.visits':'посещений',
      'privacy.back':'На главную','privacy.eyebrow':'О САЙТЕ И ТВОИХ ДАННЫХ','privacy.title':'Конфиденциальность','privacy.updated':'Обновлено 4 ноября 2026 года',
      'privacy.overviewTitle':'Общая информация','privacy.overviewBody':'Эта страница объясняет, какие данные использует сайт ShuGhost. На сайте нет регистрации, собственных платежей или форм, собирающих личные профили.',
      'privacy.storageTitle':'Настройки браузера','privacy.storageBody':'Выбранный язык сохраняется в локальном хранилище браузера. Для счётчика посещений используется случайный идентификатор текущей вкладки в sessionStorage. Эти данные можно удалить через настройки браузера.',
      'privacy.counterTitle':'Счётчик посещений','privacy.counterBody':'Сервер считает активные вкладки и общее число посещений. Общий итог сохраняется без имён или аккаунтов. IP-адрес запроса временно используется в оперативной памяти для ограничения злоупотреблений и повторного подсчёта посещений.',
      'privacy.externalTitle':'Внешние сервисы','privacy.externalBody':'Ссылки на Steam, Twitch, Telegram, Discord, Ko-fi, Dalink и электронную почту открывают сторонние сервисы. Их правила применяются после перехода. Покупки, платежи и возвраты игры обрабатывает Steam; сайт не получает платёжные данные.',
      'privacy.mediaTitle':'Изображения и новости','privacy.mediaBody':'Изображения и анимации загружаются с нашего сервера. Раздел новостей получает публичные объявления Steam через сервер сайта. Имена стримеров ведут на их открытые каналы Twitch.',
      'privacy.contactTitle':'Вопросы о данных','privacy.contactBody':'С вопросами о сайте, данных или сотрудничестве пишите на',
    },
    en: {
      'common.skip':'Skip to content','common.menu':'Menu','common.steam':'View on Steam','brand.tag':'INDIE GAMES / LITTLE WORLDS',
      'nav.home':'Home','nav.games':'Games','nav.gallery':'Gallery','nav.streamers':'Creators','nav.links':'Contact',
      'hero.eyebrow':'INDEPENDENT GAMES BY SHUGHOST','hero.title1':'Your desktop.','hero.title2':'A little chaos.',
      'hero.description':'Tiny companions. Big personalities. They live alongside you, react to your world, and turn an ordinary desktop into a little world of its own.',
      'hero.meet':'Meet the gremlins','demo.sky':'Switch day and night','demo.idle':'So, are we working or causing trouble?','demo.caption':'MINI DEMO • TRY A BUTTON ↓','demo.feed':'Treat','demo.pet':'Pet','demo.jump':'Jump',
      'demo.eatReply':'Ice cream? Now that is thoughtful!','demo.loveReply':'Fine, just one more head pat…','demo.jumpReply':'Hop! Just checking gravity.',
      'home.featuresEyebrow':'MORE THAN A SPRITE','home.featuresTitle':'A little friend.\nA lot to discover.','home.allGames':'All games',
      'feature.desktop.title':'Your desktop buddy','feature.desktop.body':'Feed, pet, choose a personality, and decide where your gremlin gets to wander.',
      'feature.ai.title':'Something to say','feature.ai.body':'Talk by text or voice. Connect AI services or enjoy the built-in replies.',
      'feature.stream.title':'Bring your stream alive','feature.stream.body':'Twitch, OBS and channel rewards. Your viewers can join in on the mischief.',
      'feature.create.title':'Make it your own','feature.create.body':'Draw characters, add animations and share your creations on Steam Workshop.',
      'home.creatorsEyebrow':'FROM STREAM TO DESKTOP','home.creatorsTitle':'Familiar faces.\nPixel personalities.','home.creatorsBody':'Our creators’ characters have moved into Desktop Gremlins. Find your favorite.','home.viewCreators':'Meet our creators',
      'home.aboutTitle':'Little worlds, made by one developer.','home.aboutBody':'I am ShuGhost. I make indie games with character, from mischievous desktop companions to quiet stories with unusual people.','home.sayHello':'Say hello',
      'games.eyebrow':'PICK YOUR LITTLE WORLD','games.title':'Games with character.','games.intro':'Different stories. One developer. Find a world to call your own.','games.available':'AVAILABLE ON STEAM',
      'games.gremlinsBody':'Give a little friend a home on your desktop. Look after them, chat by text or voice, play with friends and let your Twitch viewers join the chaos.',
      'games.dg1':'VTuber characters with their own personalities','games.dg2':'AI, voice conversations and co-op','games.dg3':'Twitch, OBS, effects and rewards','games.dg4':'Character editor and Steam Workshop','games.screenshots':'Screenshots',
      'news.title':'What’s new?','news.loading':'Loading Steam updates…','news.empty':'You can read the latest updates directly on Steam.','news.read':'Read the update','news.all':'All updates on Steam',
      'gallery.eyebrow':'TAKE A CLOSER LOOK','gallery.title':'It’s in the details.','gallery.intro':'Actual screenshots from the games. Select an image to explore it.','gallery.count':'screenshots','gallery.close':'Close image','gallery.previous':'Previous image','gallery.next':'Next image',
      'gallery.chaos':'Desktop chaos','gallery.vtubers':'VTuber companions','gallery.editor':'Character studio','gallery.characters':'Gremlin collection','gallery.effects':'Chaos settings','gallery.stream':'Streaming tools','gallery.workshop':'Steam Workshop','gallery.clockwork':'Clockwork dream',
      'streamers.eyebrow':'OUR PIXEL COMPANY','streamers.title':'From their stream.\nTo your desktop.','streamers.intro':'Meet the streamers and their gremlins. Visit their Twitch channels and find your favorite desktop companion.','streamers.count':'PLAYABLE CHARACTERS','streamers.character':'IN THE GAME','streamers.partners':'Project partners',
      'collab.jump':'For streamers',
      'collab.title':'Your gremlin in Desktop Gremlins',
      'collab.intro':'I make a custom pixel character for each streamer I work with. Your viewers can bring that gremlin to their desktops. These terms apply to both longtime and new partners.',
      'collab.terms':'How we work together',
      'collab.twitchTitle':'Link from Twitch',
      'collab.twitchBody':'Add a link to Desktop Gremlins to your Twitch channel description. Use your own wording or a banner that fits your channel.',
      'collab.twitchExample':'“Want my gremlin on your desktop? Click here!”',
      'collab.repostTitle':'Share the reveal on Telegram',
      'collab.repostBody':'Once I publish the post announcing your finished gremlin, share it on your Telegram channel. This helps introduce the game to your audience.',
      'collab.integration':'Streamers are added to the Twitch integration once their custom gremlin is ready.',
      'collab.steam':'If Steam enables Trading Cards and Points Shop items for the game, I plan to release cards, backgrounds, and avatars featuring our streamers’ characters.',
      'collab.contact':'Get in touch about collaborating',
      'collab.priorityTitle':'Queue priority',
      'collab.priorityBody':'Support the project via Dalink in any amount to arrange priority in the queue. Get in touch to agree on timing.',
      'collab.support':'Support via Dalink',
      'links.eyebrow':'LET’S STAY IN TOUCH','links.title':'More to come.','links.intro':'News, community, collaborations, or just a few words about your gremlins.','links.contactTitle':'Have an idea?\nSay hello.','links.contactBody':'For creator collaborations, game coverage, feedback and business questions.',
      'links.gremlins':'Desktop Gremlins store page','links.telegram':'News from the little worlds','links.discord':'Meet the community','links.support':'Support the developer','links.reviewTitle':'Your experience matters.','links.reviewBody':'Playing Desktop Gremlins? An honest Steam review helps me understand what works and what still needs improving.','links.reviewCta':'Leave a review',
      'footer.made':'Little worlds with character.','footer.privacy':'Privacy','footer.online':'online','footer.visits':'visits',
      'privacy.back':'Back to home','privacy.eyebrow':'ABOUT THIS SITE AND YOUR DATA','privacy.title':'Privacy','privacy.updated':'Updated November 4, 2026',
      'privacy.overviewTitle':'Overview','privacy.overviewBody':'This page explains the data used by the ShuGhost website. The site has no registration, on-site payments or forms that collect personal profiles.',
      'privacy.storageTitle':'Browser preferences','privacy.storageBody':'Your selected language is stored in your browser’s local storage. The visitor counter uses a random identifier for the current tab in sessionStorage. You can remove this data through your browser settings.',
      'privacy.counterTitle':'Visitor counter','privacy.counterBody':'The server counts active tabs and total visits. The total is stored without names or accounts. The request IP address is used temporarily in memory to limit abuse and avoid repeatedly counting visits.',
      'privacy.externalTitle':'External services','privacy.externalBody':'Links to Steam, Twitch, Telegram, Discord, Ko-fi, Dalink and email open external services. Their own rules apply after you leave. Steam handles purchases, payments and game refunds; this site does not receive payment details.',
      'privacy.mediaTitle':'Images and updates','privacy.mediaBody':'Images and animations are served from our server. The news section retrieves public Steam announcements through the website server. Creator names link to their public Twitch channels.',
      'privacy.contactTitle':'Data questions','privacy.contactBody':'For questions about the website, data or collaborations, contact',
    },
  };
  let language = 'en';
  let page = 'home';
  let route = 'home';
  let data = null;
  let imageIndex = 0;
  let demoTimer;
  let demoSequence = 0;
  let demoReply = 'demo.idle';
  const newsApp = '4981140';
  let newsRequest = 0;
  let newsLoading = false;
  let visitorId = '';
  const newsCache = new Map();
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const t = key => storeCopy[language]?.[key] ?? window.shughostSiteCopy?.[language]?.[key] ?? copy[language]?.[key] ?? copy.en[key] ?? key;
  const isPrivacy = document.body.dataset.pageKind === 'privacy';
  const dialog = $('[data-image-dialog]');
  const publicAsset = value => typeof value === 'string' && value.startsWith('assets/') && !value.includes('..');
  const twitchChannel = url => /^https:\/\/www\.twitch\.tv\/[a-z0-9_]+(?:\/about)?$/i.test(url);
  const hasSprite = ({ animation, still }) => publicAsset(animation) && publicAsset(still);
  function storedLanguage() {
    try { const saved = localStorage.getItem('shughost-language'); if (languages.includes(saved)) return saved; } catch {}
    const locale = navigator.language.toLowerCase();
    return locale.startsWith('uk') ? 'uk' : locale.startsWith('ru') ? 'ru' : 'en';
  }
  function applyLanguage(next, persist = true) {
    language = languages.includes(next) ? next : 'en';
    document.documentElement.lang = language;
    $$('[data-i18n]').forEach(node => { node.textContent = t(node.dataset.i18n); });
    $$('[data-i18n-aria]').forEach(node => { node.setAttribute('aria-label', t(node.dataset.i18nAria)); });
    $$('[data-language]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.language === language)));
    if (persist) try { localStorage.setItem('shughost-language', language); } catch {}
    const description = $('meta[name=description]');
    if (description && !isPrivacy) description.content = t('hero.description');
    document.title = isPrivacy ? t('privacy.title') + ' | ShuGhost' : 'ShuGhost | ' + (page === 'home' ? 'Desktop Gremlins' : t('nav.' + page));
    const message = $('[data-demo-message]'); if (message) message.textContent = t(demoReply);
    if (data) { renderGallery(); renderCharacters(); }
    if ($('[data-news-list]') && newsCache.has(newsApp)) renderNews(newsCache.get(newsApp));
    else if ($('[data-news-list]')) $('[data-news-list]').textContent = t(newsLoading ? 'news.loading' : 'news.empty');
    document.dispatchEvent(new Event('shughost-language'));
  }
  const sectionRoutes = new Map([['collaboration', 'streamers'], ['latest-update', 'games'], ['gallery', 'games']]);
  function scrollToSection(section) {
    requestAnimationFrame(() => {
      if (route !== section) return;
      document.getElementById(section + '-title')?.focus({preventScroll:true});
      document.getElementById(section)?.scrollIntoView({block:'start', behavior:'instant'});
    });
  }
  function setPage(next, push = false) {
    if (isPrivacy) return;
    next = next.split('?')[0];
    route = pages.includes(next) || sectionRoutes.has(next) ? next : next === 'support' ? 'links' : 'home';
    page = sectionRoutes.get(route) ?? route;
    $$('[data-page]').forEach(section => { section.hidden = section.dataset.page !== page; });
    $$('.main-navigation [data-page-target]').forEach(link => {
      const active = link.dataset.pageTarget === page;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current','page'); else link.removeAttribute('aria-current');
    });
    if (push && location.hash !== '#' + route) history.pushState({page}, '', '#' + route);
    document.title = 'ShuGhost | ' + (page === 'home' ? 'Desktop Gremlins' : t('nav.' + page));
    const navigation = $('.main-navigation'); navigation?.classList.remove('open');
    $('[data-mobile-nav]')?.setAttribute('aria-expanded','false');
    if (sectionRoutes.has(route)) scrollToSection(route);
    else window.scrollTo({top:0, behavior:'instant'});
    if (page === 'games') void loadNews();
    if (page === 'games' && data) renderGallery();
    document.dispatchEvent(new Event('shughost-page'));
  }
  $$('[data-language]').forEach(button => button.addEventListener('click', () => applyLanguage(button.dataset.language)));
  $$('[data-page-target]').forEach(link => link.addEventListener('click', event => {
    if (isPrivacy || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setPage(link.dataset.pageTarget, true);
    if (!sectionRoutes.has(route)) $('#site-view')?.focus({preventScroll:true});
  }));
  $('[data-mobile-nav]')?.addEventListener('click', event => {
    const open = $('.main-navigation').classList.toggle('open');
    event.currentTarget.setAttribute('aria-expanded', String(open));
  });
  window.addEventListener('popstate', () => setPage(location.hash.slice(1)));
  window.addEventListener('hashchange', () => { if (location.hash.slice(1) !== route) setPage(location.hash.slice(1)); });
  $('[data-back-top]')?.addEventListener('click', event => { event.preventDefault(); window.scrollTo({top:0,behavior:reducedMotion.matches?'instant':'smooth'}); });
  $$('[data-year]').forEach(node => { node.textContent = String(new Date().getFullYear()); });

  function synchronizeMotion() {
    $$('img[data-still]').forEach(image => {
      if (!image.dataset.motion) image.dataset.motion = image.getAttribute('src');
      if (image.hasAttribute('data-demo-character') && demoReply !== 'demo.idle') return;
      image.src = reducedMotion.matches ? image.dataset.still : image.dataset.motion;
    });
  }
  reducedMotion.addEventListener('change', synchronizeMotion);
  synchronizeMotion();
  const stage = $('[data-demo-stage]');
  if (stage) {
    const hour = new Date().getHours();
    stage.dataset.night = String(hour >= 19 || hour < 7);
    $('[data-sky-toggle]').setAttribute('aria-pressed', stage.dataset.night);
    $('[data-sky-toggle]').addEventListener('click', event => {
      stage.dataset.night = String(stage.dataset.night !== 'true');
      event.currentTarget.setAttribute('aria-pressed', stage.dataset.night);
    });
  }
  $$('[data-demo-action]').forEach(button => button.addEventListener('click', () => {
    const action = button.dataset.demoAction;
    if (!['eat','love','jump'].includes(action)) return;
    const images = $$('[data-demo-character]');
    clearTimeout(demoTimer);
    demoReply = 'demo.' + action + 'Reply';
    $('[data-demo-message]').textContent = t(demoReply);
    $$('[data-demo-action]').forEach(control => control.classList.toggle('active', control === button));
    const play = ++demoSequence;
    images.forEach(image => { image.src = 'assets/images/pixel-vtubers/' + image.dataset.demoId + '-' + action + '.webp?play=' + play; });
    demoTimer = setTimeout(() => {
      demoReply = 'demo.idle';
      images.forEach(image => { image.src = reducedMotion.matches ? image.dataset.still : image.dataset.motion; });
      $('[data-demo-message]').textContent = t(demoReply);
      $$('[data-demo-action]').forEach(control => control.classList.remove('active'));
    }, 2400);
  }));

  let characterFilter = 'all';
  function portraitImage(character, size) {
    const image = document.createElement('img');
    image.alt = '';
    image.width = image.height = size;
    image.loading = 'lazy';
    image.dataset.still = character.still;
    image.dataset.motion = character.animation;
    image.src = reducedMotion.matches ? character.still : character.animation;
    return image;
  }

  function renderStreamers() {
    const grid = $('[data-streamer-grid]');
    const partners = $('[data-streamer-partners]');
    const playableCards = [];
    const partnerCards = [];
    for (const creator of data.creators) {
      if (!twitchChannel(creator.url) || !publicAsset(creator.avatar)) continue;
      const playable = Boolean(creator.character) && hasSprite(creator);
      const card = document.createElement('a');
      card.className = 'streamer-card';
      card.dataset.streamer = creator.login;
      card.href = creator.url;
      card.target = '_blank';
      card.rel = 'noopener noreferrer';
      if (playable) {
        const stage = document.createElement('span');
        stage.className = 'streamer-art';
        stage.append(portraitImage(creator, 192));
        const badge = document.createElement('span');
        badge.className = 'streamer-badge';
        badge.dataset.i18n = 'streamers.character';
        badge.textContent = t(badge.dataset.i18n);
        card.append(stage, badge);
      }
      const avatar = document.createElement('img');
      avatar.className = 'streamer-avatar';
      avatar.src = creator.avatar;
      avatar.alt = '';
      avatar.width = avatar.height = 56;
      avatar.loading = 'lazy';
      const info = document.createElement('span');
      info.className = 'streamer-info';
      const name = document.createElement('b');
      name.textContent = creator.name;
      const arrow = document.createElement('span');
      arrow.className = 'streamer-arrow';
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '↗';
      info.append(name);
      card.append(avatar, info, arrow);
      card.setAttribute('aria-label', creator.name + ' · Twitch');
      (playable ? playableCards : partnerCards).push(card);
    }
    grid.replaceChildren(...playableCards);
    partners.replaceChildren(...partnerCards);
    partners.closest('section').hidden = partnerCards.length === 0;
    $('[data-playable-creators]').textContent = String(playableCards.length);
  }

  function renderCharacters() {
    if (!data) return;
    const playable = data.creators.filter(character => character.character).map(character => ({
      ...character, id: character.character, kind: 'creator',
    }));
    const all = [...data.characters, ...playable].filter(hasSprite);
    const pinned = ['satu_ris','sumin207','rei-ayanami','msvulpes'];
    const featured = [...pinned.map(id => all.find(character => character.id === id)).filter(Boolean), ...all.filter(character => !pinned.includes(character.id))];
    const card = character => {
      const article = document.createElement('article'); article.className = 'character-card'; article.dataset.character = character.id;
      const portrait = document.createElement('div'); portrait.className = 'character-portrait';
      portrait.append(portraitImage(character, 128));
      const info = document.createElement('div'); info.className = 'character-info';
      const name = document.createElement('h3'); name.textContent = character.nameKey ? t(character.nameKey) : character.name;
      const kind = document.createElement('span'); kind.className = 'character-kind'; kind.textContent = t('characters.' + character.kind);
      info.append(name, kind);
      const bioKey = character.bioKey ?? 'characters.' + character.id + '.bio';
      const bio = t(bioKey);
      if (bio !== bioKey) {
        const paragraph = document.createElement('p'); paragraph.className = 'character-description'; paragraph.textContent = bio;
        info.append(paragraph);
      }
      if (character.kind === 'creator' && twitchChannel(character.url)) {
        const link = document.createElement('a'); link.className = 'text-link'; link.href = character.url;
        link.target = '_blank'; link.rel = 'noopener noreferrer'; link.textContent = 'Twitch ↗';
        link.setAttribute('aria-label', name.textContent + ' · Twitch');
        info.append(link);
      }
      article.append(portrait, info);
      return article;
    };
    const shown = characterFilter === 'all' ? all : all.filter(character => character.kind === characterFilter);
    $('[data-featured-characters]')?.replaceChildren(...featured.map(card));
    $('[data-character-catalog]')?.replaceChildren(...shown.map(card));
    const count = $('[data-character-count]');
    if (count) count.textContent = new Intl.NumberFormat(language).format(shown.length) + ' / ' + new Intl.NumberFormat(language).format(all.length);
  }
  $$('[data-character-filter]').forEach(button => button.addEventListener('click', () => {
    characterFilter = button.dataset.characterFilter;
    $$('[data-character-filter]').forEach(control => {
      const active = control === button;
      control.classList.toggle('active', active);
      control.setAttribute('aria-pressed', String(active));
    });
    renderCharacters();
  }));

  function visibleGallery() { return data?.gallery || []; }
  function renderGallery() {
    const grid = $('[data-gallery-grid]'); if (!grid || !data) return;
    const items = visibleGallery();
    const homeShot = $('[data-home-shot]'), shotSource = items[0]?.images[language] || items[0]?.images.en;
    if (homeShot && publicAsset(shotSource)) homeShot.src = shotSource;
    $('[data-gallery-count]').textContent = String(items.length).padStart(2,'0') + ' / ' + t('gallery.count');
    const fragment = document.createDocumentFragment();
    items.forEach((item,index) => {
      const source = item.images[language] || item.images.en;
      if (!publicAsset(source)) return;
      const button = document.createElement('button'); button.type = 'button'; button.className = 'gallery-card';
      const image = document.createElement('img'); image.src = source; image.alt = t(item.caption); image.loading = 'lazy'; image.width = 1920; image.height = 1080;
      const caption = document.createElement('span'); caption.textContent = t(item.caption);
      const arrow = document.createElement('i'); arrow.textContent = '↗'; arrow.setAttribute('aria-hidden','true'); caption.append(arrow);
      button.append(image,caption); button.addEventListener('click', () => openImage(index)); fragment.append(button);
    });
    grid.replaceChildren(fragment);
    if (dialog?.open) showImage(imageIndex);
  }
  function showImage(index) {
    const items = visibleGallery(); if (!items.length) return;
    imageIndex = (index + items.length) % items.length;
    const item = items[imageIndex], source = item.images[language] || item.images.en;
    if (!publicAsset(source)) return;
    $('[data-image-preview]').src = source; $('[data-image-preview]').alt = t(item.caption);
    $('[data-image-caption]').textContent = t(item.caption);
    $('[data-image-counter]').textContent = (imageIndex+1) + ' / ' + items.length;
  }
  function openImage(index) { showImage(index); dialog.showModal(); document.body.classList.add('modal-open'); }
  $('[data-image-close]')?.addEventListener('click', () => dialog.close());
  $('[data-image-previous]')?.addEventListener('click', () => showImage(imageIndex - 1));
  $('[data-image-next]')?.addEventListener('click', () => showImage(imageIndex + 1));
  dialog?.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog?.addEventListener('close', () => { document.body.classList.remove('modal-open'); $('[data-image-preview]').removeAttribute('src'); });
  dialog?.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); showImage(imageIndex + (event.key === 'ArrowRight' ? 1 : -1)); }
  });

  function renderNews(items) {
    const list = $('[data-news-list]'); if (!list) return;
    const fragment = document.createDocumentFragment();
    items.slice(0,3).forEach(item => {
      let url; try { url = new URL(item.url); } catch { return; }
      if (url.protocol !== 'https:' || !['store.steampowered.com','steamcommunity.com'].includes(url.hostname)) return;
      const article = document.createElement('article'); article.className = 'news-card';
      const time = document.createElement('time'); const date = new Date(Number(item.date)*1000);
      if (Number.isFinite(date.getTime())) { time.dateTime = date.toISOString(); time.textContent = new Intl.DateTimeFormat(language === 'uk' ? 'uk-UA' : language === 'ru' ? 'ru-RU' : 'en-GB', {day:'numeric',month:'short',year:'numeric'}).format(date); }
      const title = document.createElement('h3'); title.textContent = String(item.title || 'Steam');
      const summary = document.createElement('p'); summary.textContent = String(item.summary || '').slice(0,180).trim();
      const link = document.createElement('a'); link.className = 'text-link'; link.href = url.href; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.textContent = t('news.read') + ' ↗';
      article.append(time,title,summary,link); fragment.append(article);
    });
    if (!fragment.childElementCount) { const empty = document.createElement('p'); empty.className = 'empty-state'; empty.textContent = t('news.empty'); fragment.append(empty); }
    list.replaceChildren(fragment);
  }
  async function loadNews() {
    const list = $('[data-news-list]'); if (!list) return;
    $('[data-news-all]').href = 'https://store.steampowered.com/news/app/' + newsApp;
    if (newsCache.has(newsApp)) { renderNews(newsCache.get(newsApp)); return; }
    const request = ++newsRequest, app = newsApp;
    newsLoading = true; list.textContent = t('news.loading');
    try {
      const response = await fetch('/api/steam-news?appid=' + app, {signal:AbortSignal.timeout(18000)});
      if (!response.ok) throw Error('Steam news unavailable');
      const result = await response.json(); const items = Array.isArray(result.items) ? result.items : [];
      newsCache.set(app, items); if (request === newsRequest && app === newsApp) renderNews(items);
    } catch { if (request === newsRequest) renderNews([]); }
    finally { if (request === newsRequest) newsLoading = false; }
  }
  function sessionId() {
    if (visitorId) return visitorId;
    try { visitorId = sessionStorage.getItem('shughost-visitor-session-v1') || ''; } catch {}
    if (!/^[a-zA-Z0-9_-]{8,64}$/.test(visitorId)) {
      visitorId = crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + '_' + Math.random().toString(36).slice(2);
      try { sessionStorage.setItem('shughost-visitor-session-v1', visitorId); } catch {}
    }
    return visitorId;
  }
  async function heartbeat(pageView = false) {
    if (!$('[data-visitor-online]') || (!pageView && document.hidden)) return;
    try {
      const response = await fetch('/api/visitor-heartbeat', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({visitorId:sessionId(),pageView}),signal:AbortSignal.timeout(7000)});
      if (!response.ok) return;
      const result = await response.json();
      if (!Number.isSafeInteger(result.online) || !Number.isSafeInteger(result.views)) return;
      $('[data-visitor-online]').textContent = new Intl.NumberFormat(language).format(result.online);
      $('[data-visitor-total]').textContent = new Intl.NumberFormat(language).format(result.views);
      $('.visitor-stats').hidden = false;
    } catch { /* Counters never prevent using the website. */ }
  }
  applyLanguage(storedLanguage(), false);
  if (!isPrivacy) {
    setPage(location.hash.slice(1).split('?')[0]);
    fetch('assets/pixel-data.json?v=20261214-401', {signal:AbortSignal.timeout(8000)}).then(response => { if (!response.ok) throw Error('Catalog unavailable'); return response.json(); }).then(result => {
      if (!Array.isArray(result.creators) || !Array.isArray(result.characters) || !Array.isArray(result.gallery)) throw Error('Invalid catalog');
      data = result; renderGallery(); renderCharacters(); renderStreamers();
      if (route === 'collaboration') scrollToSection(route);
    }).catch(() => {
      const grid = $('[data-gallery-grid]'); if (grid) { const link = document.createElement('a'); link.href = 'https://store.steampowered.com/app/4981140/'; link.className = 'empty-state'; link.textContent = t('common.steam') + ' ↗'; grid.replaceChildren(link); }
      const catalog = $('[data-character-catalog]'); if (catalog) catalog.textContent = t('characters.unavailable');
      const streamers = $('[data-streamer-status]');
      streamers.dataset.i18n = 'characters.unavailable';
      streamers.textContent = t(streamers.dataset.i18n);
      streamers.hidden = false;
      if (route === 'collaboration') scrollToSection(route);
    });
    void heartbeat(true);
    setInterval(() => void heartbeat(),30000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) void heartbeat(); });
  }
})();
