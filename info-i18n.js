(() => {
  "use strict";

  const translations = {
    en: {
      "nav.about":"About MVA","nav.contact":"Contact","nav.privacy":"Privacy","nav.security":"Data security",
      "page.skip":"Skip to content",
      "brand.aria":"My Vaping Adventure — information page",
      "brand.logoAlt":"My Vaping Adventure logo",
      "brand.tagline":"INFORM · REFLECT · MAKE YOUR OWN CHOICES",
      "nav.aria":"Main navigation",
      "nav.mission":"Our principles",
      "nav.offer":"What MVA offers",
      "nav.news":"News",
      "nav.storage":"Data & storage",
      "nav.community":"Contact & community",
      "nav.legal":"Legal notice (draft)",
      "nav.openApp":"Open diary",
      "preview.strip":"Preview · public information page in progress",
      "hero.eyebrow":"MY VAPING ADVENTURE",
      "hero.title":"Inform without condemning.",
      "hero.lead":"A personal diary and learning space about vaping, smoking and other substances people use for enjoyment. A place for personal experience, honest information and individual choices.",
      "hero.app":"Open the diary app",
      "hero.mission":"Read our principles",
      "hero.note":"No hype.<br>No shaming.<br><strong>Both sides in view.</strong>",
      "video.eyebrow":"MVA · A NEW YEAR",
      "video.title":"New resolutions? One step at a time.",
      "video.lead":"The MVA New Year video shows how a personal diary can support resolutions and the steps you choose to take.",
      "video.note":"Promotional video in German · about 1:24",
      "video.aria":"My Vaping Adventure New Year resolutions video",
      "video.unsupported":"Your browser cannot play this video.",
      "intro.aria":"MVA at a glance",
      "intro.one.kicker":"WHAT MVA AIMS TO DO",
      "intro.one.title":"Support informed decisions.",
      "intro.one.text":"MVA helps you document your use, notice personal patterns and make sense of reliable information.",
      "intro.two.kicker":"WHAT MVA IS NOT",
      "intro.two.title":"No product advertising and no treatment.",
      "intro.two.text":"MVA does not sell products for enjoyment and is not a substitute for medical advice or professional support.",
      "news.eyebrow":"MVA PREVIEW · ROADMAP",
      "news.title":"News & what comes next",
      "news.lead":"What is new in the Preview, what we are working on for the next version, and what is planned after that.",
      "news.date":"Roadmap updated: 17 December 2026",
      "news.current.tag":"NEW IN THE PREVIEW",
      "news.current.title":"Information page and contact features updated",
      "news.current.text":"Both contact forms are connected to the protected production inbox. Initial access-control and CAPTCHA rejection tests passed. A daily cleanup of messages completed more than 90 days ago and not subject to a retention hold is configured; its first scheduled run is still to be verified. Email remains an alternative.",
      "news.next.tag":"NEXT RELEASE · IN PROGRESS",
      "news.next.title":"Secure cloud storage",
      "news.next.text":"The new storage system has priority. Data preservation, synchronization and all seven data groups must be fully checked before release. No release date has been set.",
      "news.later.tag":"AFTER THAT · IN DEVELOPMENT",
      "news.later.title":"Controlled Vaping & Vape Academy",
      "news.later.text":"Planned work includes expanding Controlled Vaping, adding Vape Academy lessons, a PWA and more settings. The scope may change based on Preview test results.",
      "mission.eyebrow":"OUR PRINCIPLES",
      "mission.title":"Inform, don’t condemn—and don’t sugar-coat.",
      "mission.p1":"People have different experiences with vaping, smoking and other substances used for enjoyment. Some find them pleasant, relaxing or social; at the same time, they can involve health, mental, social and financial downsides. MVA aims to show both sides clearly, in plain language and without shaming anyone.",
      "mission.p2":"Personal experience and scientific findings are not the same. We want to distinguish them and make sources easy to follow. A pleasant experience does not remove risks; an honest account of risks does not mean judging people. The two sides do not have to carry equal weight.",
      "mission.p3":"MVA helps people understand their use, make their own decisions and work towards change if they want to. We do not encourage consumption or pretend that one solution fits everyone.",
      "mission.principle1.title":"Respect, not shame",
      "mission.principle1.text":"We talk about actions and consequences without putting people down.",
      "mission.principle2.title":"Experience with context",
      "mission.principle2.text":"People can describe benefits they have experienced, as well as risks and uncertainties.",
      "mission.principle3.title":"Self-determination",
      "mission.principle3.text":"We offer guidance without dictating decisions. Everyone has the right to make informed choices, set personal boundaries and accept or decline support.",
      "mission.principle4.title":"Equality and participation",
      "mission.principle4.text":"Everyone deserves equal rights, opportunities and respect, regardless of origin, gender, identity, disability, religion, social circumstances or substance use experiences. We aim to reduce barriers and give adults accessible, free access to knowledge and dialogue.",
      "mission.principle5.title":"Solidarity and cohesion",
      "mission.principle5.text":"We encourage mutual support, respectful dialogue and understanding. Nobody should be excluded because of their experiences or difficulties. We can learn from each other without putting pressure on others.",
      "mission.principle6.title":"Protection and anti-discrimination",
      "mission.principle6.text":"We oppose discrimination, stigma, hate and harassment. We stand for respectful conduct, protection of personal data and respect for others’ boundaries. Protecting young people and everyone’s health matters to us.",
      "mission.principle7.title":"Openness and shared learning",
      "mission.principle7.text":"We publish MVA’s own source code under the MIT License so others can inspect, use and build on it. Third-party materials remain excluded; changes to the official project are managed by Patrick and authorized contributors.",
      "offer.eyebrow":"WHAT MVA OFFERS",
      "offer.title":"A place to document and learn.",
      "offer.lead":"The app combines a personal diary with learning materials and tools for reflection.",
      "offer.diary.title":"Vaping diary",
      "offer.diary.text":"Record different forms of consumption, filter entries and review weekly summaries.",
      "offer.devices.title":"Device collection",
      "offer.devices.text":"Manage your devices with photos and instruction manuals.",
      "offer.materials.title":"Material collection",
      "offer.materials.text":"Record information about your liquids, herbs and cannabis varieties.",
      "offer.photos.title":"Photo gallery",
      "offer.photos.text":"Collect and manage your own photos.",
      "offer.education.title":"Vape Academy (Education)",
      "offer.education.text":"Learning materials on fundamentals, nicotine, cannabis and e-liquid calculations; individual courses are still being developed in Preview.",
      "offer.controlled.title":"Controlled Vaping",
      "offer.controlled.text":"Reflect on consumption patterns, set personal goals and rules, and review the week. The multi-step programme is still being developed.",
      "offer.adventure.title":"Adventure system",
      "offer.adventure.text":"Experience points and virtual progress accompany app use. The system is not intended to encourage greater consumption.",
      "offer.backups.title":"Backups and export",
      "offer.backups.text":"JSON backups and CSV exports help preserve and reuse your own data.",
      "offer.community.title":"Community and dialogue",
      "offer.community.text":"Contact, guestbook and forum support feedback and respectful dialogue. Community features are still being tested in Preview.",
      "offer.custom.title":"Personal settings",
      "offer.custom.text":"Adapt language, theme and consumption categories to your needs.",
      "project.title":"About the project",
      "project.history":"My Vaping Adventure began in 2026 as an independent project for documenting consumption and sharing knowledge. Development proceeds on GitHub, with new features tested in Preview first.",
      "project.tech":"MVA is a browser-based web application with local storage and an optional encrypted cloud. German, English and French are supported; some translations are still in progress.",
      "project.license":"MVA’s original source code is licensed under MIT. It may be used, modified, redistributed and used commercially. The license covers copies, not write access to the official repository. Third-party materials are excluded.",
      "project.status":"This overview includes features from both the main version and Preview. Not every feature has been released for general use.",
      "storage.eyebrow":"DATA & STORAGE",
      "storage.title":"You choose where your diary is stored.",
      "storage.lead":"This overview explains the storage options in plain language. It is not a complete privacy policy.",
      "storage.local.tag":"LOCAL",
      "storage.local.title":"On your device",
      "storage.local.text":"In local mode, app data stays in this browser on this device. It is not automatically synchronized with other devices. Clearing browser data or changing devices can end access to local data.",
      "storage.cloud.tag":"OPTIONAL",
      "storage.cloud.title":"Encrypted cloud",
      "storage.cloud.text":"If you use the cloud, the app encrypts your save in the browser before uploading it. Restoring access may require a password and, depending on your account, a separate recovery code. Keeping an additional JSON backup is still a good idea.",
      "storage.note":"<strong>Important:</strong> Encryption is no substitute for your own backup. Keep recovery codes separately and securely. This short explanation does not cover every technical detail or all data processed for sign-in and operation.",
      "support.button":"Support via PayPal",
      "support.eyebrow":"SUPPORT THE PROJECT",
      "support.title":"MVA aims to stay free for everyone.",
      "support.text":"If you would like to support MVA voluntarily, choose an amount via PayPal. Check the recipient and amount in PayPal before sending. Support is voluntary and does not come with anything in return.",
      "community.eyebrow":"QUESTIONS & COMMUNITY",
      "community.title":"Contact & community",
      "community.lead":"Have a question, feedback or something to discuss with others? Here are the MVA areas for getting in touch and taking part.",
      "community.contact.tag":"CONTACT",
      "community.contact.title":"Get in touch",
      "community.contact.text":"For questions, technical feedback and ideas. Use the contact form to send a message.",
      "community.contact.link":"Open contact form",
      "community.guestbook.tag":"GUESTBOOK",
      "community.guestbook.title":"Greetings & feedback",
      "community.guestbook.text":"Read approved entries. You need to be signed in to a cloud account to write; new posts are reviewed before they appear.",
      "community.guestbook.link":"View guestbook",
      "community.forum.tag":"FORUM",
      "community.forum.title":"Join the conversation",
      "community.forum.text":"You can read topics without an account. You need to be signed in to a cloud account to post; new posts are reviewed.",
      "community.forum.link":"Open forum",
      "community.note":"Guestbook and forum posts may be public. Do not share private diary or health information there.",
      "legal.eyebrow":"LEGAL",
      "legal.title":"This page is still a Preview.",
      "nav.terms":"Terms of use",
      "legal.notice.title":"Legal information at a glance.",
      "legal.notice.text":"Current drafts: <a href=\"impressum.html\">Legal notice</a> · <a href=\"agb.html\">Terms of use</a> · <a href=\"datenschutz.html\">Privacy policy</a> · <a href=\"datensicherheit.html\">Data security information</a>. Outstanding review items remain marked until release.",
      "legal.medical":"MVA is for information and self-reflection. It does not provide a diagnosis or individual medical or addiction-treatment advice.",
      "closing.aria":"Open the app",
      "closing.eyebrow":"YOUR DIARY · YOUR DECISION",
      "closing.title":"Curious about MVA?",
      "closing.text":"Open the Preview to take a look at the app.",
      "closing.app":"Open the diary app",
      "footer.preview":"· Preview",
      "footer.text":"A project for information, documentation and reflection."
    },
    fr: {
      "nav.about":"À propos de MVA","nav.contact":"Contact","nav.privacy":"Confidentialité","nav.security":"Sécurité des données",
      "page.skip":"Aller au contenu",
      "brand.aria":"My Vaping Adventure — page d’information",
      "brand.logoAlt":"Logo My Vaping Adventure",
      "brand.tagline":"S’INFORMER · RÉFLÉCHIR · CHOISIR",
      "nav.aria":"Navigation principale",
      "nav.mission":"Nos principes",
      "nav.offer":"Ce que propose MVA",
      "nav.news":"Actualités",
      "nav.storage":"Données et stockage",
      "nav.community":"Contact et communauté",
      "nav.legal":"Mentions légales (projet)",
      "nav.openApp":"Ouvrir le journal",
      "preview.strip":"Aperçu · page d’information publique en préparation",
      "hero.eyebrow":"MY VAPING ADVENTURE",
      "hero.title":"Informer sans condamner.",
      "hero.lead":"Un journal personnel et un espace d’apprentissage autour du vapotage, du tabac et d’autres produits consommés pour le plaisir. Un lieu pour partager des expériences, consulter des informations honnêtes et faire ses propres choix.",
      "hero.app":"Ouvrir l’application journal",
      "hero.mission":"Lire nos principes",
      "hero.note":"Sans enjoliver.<br>Sans culpabiliser.<br><strong>Les deux côtés en vue.</strong>",
      "video.eyebrow":"MVA · NOUVELLE ANNÉE",
      "video.title":"De nouvelles résolutions ? Pas à pas.",
      "video.lead":"La vidéo de MVA pour le Nouvel An montre comment un journal personnel peut accompagner vos résolutions et les étapes que vous choisissez.",
      "video.note":"Vidéo de présentation en allemand · environ 1 min 24",
      "video.aria":"Vidéo My Vaping Adventure sur les résolutions du Nouvel An",
      "video.unsupported":"Votre navigateur ne peut pas lire cette vidéo.",
      "intro.aria":"MVA en bref",
      "intro.one.kicker":"L’OBJECTIF DE MVA",
      "intro.one.title":"Favoriser des choix éclairés.",
      "intro.one.text":"MVA aide à noter sa consommation, à repérer ses habitudes et à mieux évaluer des informations fiables.",
      "intro.two.kicker":"CE QUE MVA N’EST PAS",
      "intro.two.title":"Ni publicité pour des produits ni traitement.",
      "intro.two.text":"MVA ne vend aucun produit de consommation et ne remplace ni un avis médical ni un accompagnement professionnel.",
      "news.eyebrow":"APERÇU MVA · FEUILLE DE ROUTE",
      "news.title":"Actualités et prochaines étapes",
      "news.lead":"Les nouveautés de l’aperçu, les travaux prévus pour la prochaine version et la suite du projet.",
      "news.date":"Feuille de route mise à jour le 17 décembre 2026",
      "news.current.tag":"NOUVEAU DANS L’APERÇU",
      "news.current.title":"Page d’information et espace contact améliorés",
      "news.current.text":"Les deux formulaires sont reliés à la boîte de réception de production protégée. Les premiers tests de contrôle d’accès et de rejet des CAPTCHA invalides ont réussi. Une suppression quotidienne des messages clôturés depuis plus de 90 jours et non soumis à une obligation de conservation est configurée ; sa première exécution reste à vérifier. Le courriel reste une alternative.",
      "news.next.tag":"PROCHAINE VERSION · EN COURS",
      "news.next.title":"Stockage cloud sécurisé",
      "news.next.text":"Le nouveau stockage est prioritaire. La conservation des données, la synchronisation et les sept groupes de données doivent être vérifiés avant la publication. Aucune date de sortie n’est fixée.",
      "news.later.tag":"ENSUITE · EN DÉVELOPPEMENT",
      "news.later.title":"Vapotage contrôlé et Vape Academy",
      "news.later.text":"Les travaux prévus comprennent le développement du programme de vapotage contrôlé, des cours Vape Academy, une PWA et des réglages supplémentaires. Le périmètre peut évoluer selon les résultats des tests de l’aperçu.",
      "mission.eyebrow":"NOS PRINCIPES",
      "mission.title":"Informer, sans diaboliser ni embellir.",
      "mission.p1":"Les expériences du vapotage, du tabac et d’autres produits consommés pour le plaisir varient d’une personne à l’autre. Certains y trouvent du plaisir, de la détente ou un lien social ; ces usages peuvent aussi avoir des conséquences sur la santé, le bien-être psychique, la vie sociale et les finances. MVA veut présenter les deux côtés clairement et sans culpabiliser.",
      "mission.p2":"Une expérience personnelle et un résultat scientifique ne sont pas la même chose. Nous voulons les distinguer et rendre les sources faciles à consulter. Une expérience agréable n’efface pas les risques ; parler honnêtement des risques ne signifie pas juger les personnes. Les deux côtés n’ont pas à avoir le même poids.",
      "mission.p3":"MVA aide chacun à mieux comprendre sa consommation, à faire ses propres choix et, si nécessaire, à envisager des changements. Nous ne poussons pas à la consommation et ne prétendons pas qu’une même solution convienne à tout le monde.",
      "mission.principle1.title":"Le respect, sans honte",
      "mission.principle1.text":"Nous parlons des comportements et de leurs conséquences sans dévaloriser les personnes.",
      "mission.principle2.title":"L’expérience mise en perspective",
      "mission.principle2.text":"Les bénéfices ressentis peuvent être évoqués, tout comme les risques et les incertitudes.",
      "mission.principle3.title":"Autodétermination",
      "mission.principle3.text":"Nous proposons des repères sans imposer de décisions. Chacun a le droit de faire des choix éclairés, de fixer ses limites et d’accepter ou de refuser un soutien.",
      "mission.principle4.title":"Égalité et participation",
      "mission.principle4.text":"Chaque personne mérite les mêmes droits, chances et respect, indépendamment de son origine, de son genre, de son identité, de son handicap, de sa religion, de sa situation sociale ou de ses expériences de consommation. Nous souhaitons réduire les obstacles et permettre aux adultes un accès gratuit et aussi accessible que possible aux connaissances et aux échanges.",
      "mission.principle5.title":"Solidarité et cohésion",
      "mission.principle5.text":"Nous encourageons l’entraide, les échanges respectueux et la compréhension mutuelle. Personne ne devrait être exclu en raison de ses expériences ou de ses difficultés. Nous pouvons apprendre les uns des autres sans exercer de pression.",
      "mission.principle6.title":"Protection et lutte contre les discriminations",
      "mission.principle6.text":"Nous nous opposons aux discriminations, à la stigmatisation, à la haine et au harcèlement. Nous défendons le respect, la protection des données personnelles et des limites d’autrui. La protection des jeunes et la santé de tous nous tiennent à cœur.",
      "mission.principle7.title":"Ouverture et apprentissage partagé",
      "mission.principle7.text":"Nous publions le code source propre à MVA sous licence MIT afin que chacun puisse l’examiner, l’utiliser et le faire évoluer. Les contenus tiers restent exclus ; les modifications du projet officiel sont gérées par Patrick et les contributeurs autorisés.",
      "offer.eyebrow":"CE QUE PROPOSE MVA",
      "offer.title":"Un espace pour noter et apprendre.",
      "offer.lead":"L’application associe un journal personnel à des contenus pédagogiques et à des outils de réflexion.",
      "offer.diary.title":"Journal de vapotage",
      "offer.diary.text":"Consigner les différents modes de consommation, filtrer les entrées et consulter les bilans hebdomadaires.",
      "offer.devices.title":"Collection d’appareils",
      "offer.devices.text":"Gérer ses appareils avec des photos et des notices.",
      "offer.materials.title":"Collection de produits",
      "offer.materials.text":"Consigner des informations sur ses liquides, plantes et variétés de cannabis.",
      "offer.photos.title":"Galerie photo",
      "offer.photos.text":"Rassembler et gérer ses propres photos.",
      "offer.education.title":"Vape Academy (Éducation)",
      "offer.education.text":"Contenus sur les bases, la nicotine, le cannabis et les calculs de liquides ; certains cours sont encore en développement dans l’aperçu.",
      "offer.controlled.title":"Vapotage contrôlé",
      "offer.controlled.text":"Réfléchir à ses habitudes, définir ses objectifs et règles, puis faire le bilan de la semaine. Le programme en plusieurs étapes est encore en développement.",
      "offer.adventure.title":"Système Adventure",
      "offer.adventure.text":"Des points d’expérience et une progression virtuelle accompagnent l’utilisation. Le système ne vise pas à encourager une consommation accrue.",
      "offer.backups.title":"Sauvegardes et exportation",
      "offer.backups.text":"Les sauvegardes JSON et les exports CSV permettent de conserver et réutiliser ses données.",
      "offer.community.title":"Communauté et échanges",
      "offer.community.text":"Contact, livre d’or et forum favorisent les retours et les échanges respectueux. Ces fonctions sont encore testées dans l’aperçu.",
      "offer.custom.title":"Réglages personnels",
      "offer.custom.text":"Adapter la langue, le thème et les catégories de consommation à ses besoins.",
      "project.title":"À propos du projet",
      "project.history":"My Vaping Adventure est né en 2026 comme projet indépendant de documentation de la consommation et de partage des connaissances. Le développement se poursuit sur GitHub ; les nouveautés sont d’abord testées dans l’aperçu.",
      "project.tech":"MVA est une application web accessible depuis un navigateur, avec stockage local et cloud chiffré facultatif. L’allemand, l’anglais et le français sont pris en charge ; certaines traductions sont encore en cours.",
      "project.license":"Le code source original de MVA est publié sous licence MIT. Il peut être utilisé, modifié, redistribué et exploité commercialement. La licence concerne les copies et ne donne pas accès en écriture au dépôt officiel. Les contenus tiers sont exclus.",
      "project.status":"Cette présentation inclut les fonctions de la version principale et de l’aperçu. Toutes ne sont pas encore disponibles pour un usage général.",
      "storage.eyebrow":"DONNÉES ET STOCKAGE",
      "storage.title":"Vous choisissez où votre journal est conservé.",
      "storage.lead":"Cette présentation explique les options de stockage simplement. Elle ne constitue pas une politique de confidentialité complète.",
      "storage.local.tag":"LOCAL",
      "storage.local.title":"Sur votre appareil",
      "storage.local.text":"En mode local, les données de l’application restent dans le navigateur de cet appareil. Elles ne sont pas automatiquement synchronisées avec d’autres appareils. Effacer les données du navigateur ou changer d’appareil peut rendre les données locales inaccessibles.",
      "storage.cloud.tag":"FACULTATIF",
      "storage.cloud.title":"Cloud chiffré",
      "storage.cloud.text":"Si vous utilisez le cloud, l’application chiffre les données dans le navigateur avant leur envoi. La récupération peut nécessiter un mot de passe et, selon le compte, un code de récupération séparé. Il reste conseillé de conserver une sauvegarde JSON supplémentaire.",
      "storage.note":"<strong>Important :</strong> Le chiffrement ne remplace pas une sauvegarde personnelle. Conservez les codes de récupération séparément et en lieu sûr. Cette brève présentation ne décrit pas tous les détails techniques ni toutes les données traitées pour la connexion et le fonctionnement.",
      "support.button":"Soutenir via PayPal",
      "support.eyebrow":"SOUTENIR LE PROJET",
      "support.title":"MVA souhaite rester gratuit pour tous.",
      "support.text":"Si vous souhaitez soutenir MVA volontairement, choisissez librement un montant via PayPal. Vérifiez le destinataire et le montant dans PayPal avant l’envoi. Le soutien est volontaire et sans contrepartie.",
      "community.eyebrow":"QUESTIONS ET ÉCHANGES",
      "community.title":"Contact et communauté",
      "community.lead":"Une question, une remarque ou envie d’échanger ? Retrouvez ici les espaces MVA pour nous contacter et participer.",
      "community.contact.tag":"CONTACT",
      "community.contact.title":"Nous écrire",
      "community.contact.text":"Pour vos questions, remarques techniques et idées, utilisez le formulaire de contact.",
      "community.contact.link":"Ouvrir le formulaire",
      "community.guestbook.tag":"LIVRE D’OR",
      "community.guestbook.title":"Messages et retours",
      "community.guestbook.text":"Consultez les contributions validées. Pour écrire, vous devez être connecté à un compte cloud ; les nouveaux messages sont vérifiés avant publication.",
      "community.guestbook.link":"Voir le livre d’or",
      "community.forum.tag":"FORUM",
      "community.forum.title":"Échanger ensemble",
      "community.forum.text":"Les sujets sont consultables sans compte. Pour publier, vous devez être connecté à un compte cloud ; les nouvelles contributions sont vérifiées.",
      "community.forum.link":"Ouvrir le forum",
      "community.note":"Les messages du livre d’or et du forum peuvent être publics. N’y partagez pas de données privées de votre journal ni d’informations de santé.",
      "legal.eyebrow":"INFORMATIONS LÉGALES",
      "legal.title":"Cette page est encore un aperçu.",
      "nav.terms":"Conditions d’utilisation",
      "legal.notice.title":"Informations juridiques en un coup d’œil.",
      "legal.notice.text":"Versions de travail actuelles : <a href=\"impressum.html\">Mentions légales</a> · <a href=\"agb.html\">Conditions d’utilisation</a> · <a href=\"datenschutz.html\">Politique de confidentialité</a> · <a href=\"datensicherheit.html\">Sécurité des données</a>. Les points restant à vérifier sont signalés jusqu’à la publication.",
      "legal.medical":"MVA informe et favorise la réflexion personnelle. Le site ne fournit ni diagnostic ni conseil médical ou thérapeutique personnalisé.",
      "closing.aria":"Accéder à l’application",
      "closing.eyebrow":"VOTRE JOURNAL · VOTRE CHOIX",
      "closing.title":"Curieux de découvrir MVA ?",
      "closing.text":"Ouvrez l’aperçu pour découvrir l’application.",
      "closing.app":"Ouvrir le journal",
      "footer.preview":"· Aperçu",
      "footer.text":"Un projet pour s’informer, consigner et réfléchir."
    }
  };

  const flags = {
    de: '<svg class="language-flag" viewBox="0 0 60 40" aria-hidden="true"><rect width="60" height="13.333" fill="#000"/><rect y="13.333" width="60" height="13.334" fill="#dd0000"/><rect y="26.667" width="60" height="13.333" fill="#ffce00"/></svg>',
    en: '<svg class="language-flag" viewBox="0 0 60 40" aria-hidden="true"><rect width="20" height="40" fill="#002395"/><rect x="20" width="20" height="40" fill="#fff"/><rect x="40" width="20" height="40" fill="#ed2939"/></svg>',
    fr: '<svg class="language-flag" viewBox="0 0 60 40" aria-hidden="true"><rect width="60" height="40" fill="#012169"/><path d="M0 0 60 40M60 0 0 40" stroke="#fff" stroke-width="9"/><path d="M0 0 60 40M60 0 0 40" stroke="#c8102e" stroke-width="4"/><path d="M30 0v40M0 20h60" stroke="#fff" stroke-width="13"/><path d="M30 0v40M0 20h60" stroke="#c8102e" stroke-width="7"/></svg>'
  };
  const labels = {de:"English",en:"Français",fr:"Deutsch"};
  const ariaLabels = {de:"Switch to English",en:"Passer en français",fr:"Zu Deutsch wechseln"};
  const order = ["de","en","fr"];
  const originalText = new WeakMap();
  const originalHtml = new WeakMap();
  const originalAttrs = new WeakMap();
  const readLanguage = () => {
    let saved = null;
    try { saved = localStorage.getItem("mva_language"); } catch (_) {}
    if (order.includes(saved)) return saved;
    const browserLanguages = typeof navigator !== "undefined" && Array.isArray(navigator.languages) && navigator.languages.length
      ? navigator.languages
      : [typeof navigator !== "undefined" ? navigator.language : ""];
    const detected = browserLanguages
      .map(value => String(value || "").toLowerCase().split(/[-_]/)[0])
      .find(value => order.includes(value)) || "de";
    try { localStorage.setItem("mva_language",detected); } catch (_) {}
    return detected;
  };
  let language = readLanguage();

  function originalAttr(el,name) {
    let values = originalAttrs.get(el);
    if (!values) { values = {}; originalAttrs.set(el,values); }
    if (!(name in values)) values[name] = el.getAttribute(name);
    return values[name];
  }

  function applyLanguage() {
    document.documentElement.lang = language;
    document.querySelectorAll("[data-info-i18n]").forEach(el => {
      if (!originalText.has(el)) originalText.set(el,el.textContent);
      const key = el.getAttribute("data-info-i18n");
      el.textContent = language === "de" ? originalText.get(el) : (translations[language]?.[key] ?? originalText.get(el));
    });
    document.querySelectorAll("[data-info-html]").forEach(el => {
      if (!originalHtml.has(el)) originalHtml.set(el,el.innerHTML);
      const key = el.getAttribute("data-info-html");
      el.innerHTML = language === "de" ? originalHtml.get(el) : (translations[language]?.[key] ?? originalHtml.get(el));
    });
    document.querySelectorAll("[data-info-aria]").forEach(el => {
      const key = el.getAttribute("data-info-aria");
      const original = originalAttr(el,"aria-label");
      el.setAttribute("aria-label",language === "de" ? original : (translations[language]?.[key] ?? original));
    });
    document.querySelectorAll("[data-info-alt]").forEach(el => {
      const key = el.getAttribute("data-info-alt");
      const original = originalAttr(el,"alt");
      el.setAttribute("alt",language === "de" ? original : (translations[language]?.[key] ?? original));
    });
    const title = document.querySelector("[data-info-title]");
    if (title) {
      if (!originalText.has(title)) originalText.set(title,title.textContent);
      title.textContent = language === "de" ? originalText.get(title) : (language === "en" ? "My Vaping Adventure — Vaping Diary & Education" : "My Vaping Adventure — Journal de consommation et éducation");
    }
    const description = document.querySelector("[data-info-description]");
    if (description) {
      const original = originalAttr(description,"content");
      const values = {
        en:"Free personal consumption diary for adults: record vaping and smoking, reflect on habits and explore factual learning materials.",
        fr:"Journal de consommation gratuit pour adultes : documenter le vapotage et le tabagisme, réfléchir à ses habitudes et découvrir des ressources éducatives."
      };
      description.setAttribute("content",language === "de" ? original : values[language]);
    }
    const button = document.querySelector("#info-language-switch");
    if (button) {
      const next = order[(order.indexOf(language)+1)%order.length];
      button.innerHTML = flags[next] + "<span>" + labels[language] + "</span>";
      button.setAttribute("aria-label",ariaLabels[language]);
    }
  }

  document.addEventListener("click",event => {
    if (!event.target.closest("#info-language-switch")) return;
    language = order[(order.indexOf(language)+1)%order.length];
    try { localStorage.setItem("mva_language",language); } catch (_) {}
    applyLanguage();
  });
  applyLanguage();
})();
