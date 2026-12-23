/* Unreviewed EN/FR translations of the exact German Preview drafts. */
window.MVA_LEGAL_TRANSLATIONS = {
  "hashes": {
    "impressum": "fce59501",
    "datenschutz": "80c8376e",
    "datensicherheit": "66dab153",
    "agb": "7371ac5b"
  },
  "en": {
    "impressum": [
      [
        "Legal notice",
        "Working draft for the Preview. The direct contact form is connected to the production inbox and has been successfully tested."
      ],
      [
        "Not yet complete",
        "Provider and contact details have been entered. Editorial responsibility and tax details have been clarified. Technical testing of the contact form has been completed. Final legal review is still pending."
      ],
      [
        "Provider",
        "My Vaping Adventure\nPatrick Christoph Dornfeld\nAn der alten Weberei 9a\n79206 Breisach\nGermany"
      ],
      [
        "Contact",
        "Email: myvapingadventure@gmail.com\nYou can reach the protected production inbox via the direct contact form in addition to the email address."
      ],
      [
        "Editorial responsibility",
        "Responsible for editorial content pursuant to § 18(2) MStV: Patrick Christoph Dornfeld, address as above.\nFurther information about registers, regulatory authorities or professional regulations is required only if it actually applies to the provider."
      ],
      [
        "Further information",
        "This working draft is not a finally reviewed legal notice. The privacy policy and terms of use are prepared separately."
      ]
    ],
    "datensicherheit": [
      [
        "Data security information"
      ],
      [
        "In brief",
        "You choose between local storage and optional cloud storage. The private diary is separate from public community areas. The Preview is under development; no independent security audit has been carried out."
      ],
      [
        "Public source code and copies",
        "MVA’s own source code is publicly available under the MIT licence. This facilitates inspection and independent review but is not itself a security audit or a guarantee that the software is error-free. The licence permits modified copies and forks; it does not grant write access to the official repository or access to diary or cloud data. Use only the official MVA site for sensitive entries and, for copies, check who operates them and what changes have been made. Third-party material is excluded from the MIT licence."
      ],
      [
        "Local storage",
        "Local Storage and IndexedDB store data in the browser. Larger saves may be in IndexedDB. Local diary data should not be assumed to be encrypted. Device locks, separate browser profiles and secure exports are important. Clearing browser data or losing a device can destroy data."
      ],
      [
        "Cloud and encryption",
        "The reviewed source code uses Web Crypto with AES-GCM (256-bit) and PBKDF2 with SHA-256 and 600,000 iterations for password-based key derivation. Random initialisation vectors are used for encryption. Depending on the storage format, encrypted key wrappers and recovery codes exist. The app encrypts private saves before upload. Authentication data, technical metadata and public contributions are not fully covered by this encryption. Absolute confidentiality from all parties is not guaranteed."
      ],
      [
        "New cloud storage",
        "The Preview tests separate data groups: diary, devices, varieties, photos, Adventure progress, Controlled Vaping and settings. Media can be managed separately. Revision checks, read-back checks and recovery copies are designed to prevent data loss and overwriting. Full release for all accounts and the actual effectiveness of server-side access controls remain to be confirmed."
      ],
      [
        "Signing in and out",
        "Supabase Auth handles sign-in. The cloud uses HTTPS. Account association and server-side access restrictions are essential safeguards. Signing out is intended to terminate active cloud access; it does not automatically guarantee removal of all local copies. Do not use sensitive data on shared devices."
      ],
      [
        "Backups and recovery",
        "Create JSON backups regularly and store them securely. CSV is for analysis and is not necessarily a complete backup. Exports may contain unencrypted personal information. Store recovery codes separately from passwords and never share them by email. Loss of key material may permanently prevent access to encrypted data."
      ],
      [
        "Voluntary project support",
        "The support button opens the external PayPal payment page. MVA does not embed a PayPal payment form or payment SDK or store card details or PayPal credentials through this link. The business account must be managed separately from diary data. Multi-factor authentication and restricted access to transaction data are recommended; their configuration remains to be confirmed."
      ],
      [
        "Contact inbox and spam protection",
        "The successfully tested contact forms of the Preview app and information site send messages via HTTPS to a separate message table in the production Supabase project. Server-side Cloudflare Turnstile verification, field validation and rate limits are intended to limit automated or abusive submissions. Public and ordinary signed-in accounts have no direct read access to the message table; the server checks operator authorisation. The administration page does not persist its session in the browser. Messages are not encrypted with the diary’s password-based end-to-end encryption. The operator can read and delete them for processing. The daily production deletion routine for completed messages without a retention hold after 90 days is configured. Six simulated cases succeeded; the first automatic run and final security review remain pending. The primary production database is in Ireland (eu-west-1), the test database in Stockholm (eu-north-1); other processing locations are not excluded. Please do not submit sensitive information."
      ],
      [
        "Community inbox and contact requests",
        "The personal inbox is a separate community feature for authorised test accounts. Requests use an authenticated interface; account and contact association, blocks, server-side permissions and rate limits are intended to restrict unauthorised access and abuse. Messages are not protected by the diary’s password-based end-to-end encryption. A report may require authorised review of the reported content. Removing a message from one’s own inbox is distinct from final server-side deletion. Full review of access controls, deletion rules, logs and moderation permissions is required before general release."
      ],
      [
        "Private and public experience reports",
        "Private reports are stored within private settings of the respective local or encrypted cloud save. The publication preparation area creates a separate copy in working memory; actual private reports are not currently published there. The separate publication test is not the personal data store. For future release, public content must be stored separately and clear visibility, release, moderation and deletion rules must be implemented. Private reports can be part of personal backups; protect them accordingly."
      ],
      [
        "Security limitations and outstanding reviews",
        "No protection against compromised devices, malicious browser extensions, malware or tampered delivered code can be guaranteed. Outstanding items include independent security review, production access controls, complete deletion, media and multi-device regression tests, outage and recovery procedures and documented organisational measures. No certification or complete GDPR compliance is claimed."
      ],
      [
        "Report a security issue",
        "Contact: myvapingadventure@gmail.com. Describe the issue without passwords, recovery codes or private diary contents."
      ]
    ],
    "agb": [
      [
        "General terms and conditions",
        "Working draft for internal review."
      ],
      [
        "Draft – not yet published",
        "This page presents a working draft, not finally adopted terms of use. The Preview registration screen is also only a draft form and does not create an account."
      ],
      [
        "§ 1 Provider and scope",
        "The provider of My Vaping Adventure (MVA) is Patrick Christoph Dornfeld, service address as stated in the legal notice, email: myvapingadventure@gmail.com, and the contact form. These terms apply to use of the web application, including its information pages and the functions made available.\nIndividual agreements to the contrary take precedence. Mandatory statutory consumer rights remain unaffected."
      ],
      [
        "§ 2 Purpose and scope of services",
        "MVA serves personal documentation, reflection and education about vaping and related forms of consumption. It may include a diary, device and variety management, analyses, learning content, goal planning, local storage, optional cloud storage and community features. The functions actually enabled and described are decisive.\nMVA follows the principle of education rather than demonisation. The app is designed to support informed decisions, not encourage starting, increasing or resuming consumption. MVA does not sell or broker the relevant consumer products."
      ],
      [
        "§ 3 Participation and conclusion of contract",
        "Use is limited to people aged 18 or over. Users must provide truthful information when asked about age. An account is required only for features requiring sign-in.\nFor features requiring registration, the user contract is concluded by completing registration and expressly accepting these terms; for account-free use, by express acceptance before using the relevant features. The terms are made available before the contract is concluded and can be saved."
      ],
      [
        "§ 4 Costs and voluntary support",
        "Current use is free. Voluntary support payments are not required for use and confer no right to additional features or preferential treatment. Payment providers may have their own terms. Tax deductibility is not guaranteed.\nPaid additional services require a separate express agreement. Free use is not automatically converted to a paid subscription."
      ],
      [
        "§ 5 User account and credentials",
        "Users protect their credentials from third-party access and inform the provider of suspected misuse. Accounts may not be transferred without the provider’s consent. Registration details must be accurate and current where required.\nThe provider does not ask users to send their password or recovery key by email."
      ],
      [
        "§ 6 Storage, backup and privacy",
        "Depending on the chosen feature, data is stored locally on the device or in the optional cloud. Local data may be lost, for example when browser data is deleted or a device is lost. Users should regularly use the offered export and backup features and keep recovery information secure. The provider’s statutory obligations regarding data security and liability remain unaffected.\nLoss of credentials or keys may make recovery of encrypted data impossible. Actual features and recovery options are explained in the app.\nThe separate privacy policy contains information about personal data, providers, retention periods, legal bases and data subject rights. Consent is obtained separately where required. Acceptance of these terms does not replace consent under data protection law."
      ],
      [
        "§ 7 Health information and personal responsibility",
        "Learning content, calculators, statistics and goal programmes are for general information and self-reflection. They replace neither medical diagnosis nor individual medical advice, therapy or addiction treatment. No particular health effect or outcome is guaranteed.\nNicotine and other psychoactive substances can cause dependence and health risks. Seek professional advice for health complaints or treatment questions. Contact emergency services in acute medical emergencies.\nUsers must observe applicable laws and manufacturer safety information. Calculator results must be independently checked before practical use. Statutory liability rules remain unaffected."
      ],
      [
        "§ 8 Points, levels and game features",
        "Where virtual points, levels or awards are available, they serve orientation and motivation for documentation and reflection. They have no monetary value, cannot be paid out and confer no claim to real rewards. They are not intended to reward increased consumption."
      ],
      [
        "§ 9 User content and rights of use",
        "Users retain their rights to their own texts, images and other content. They grant MVA only the non-exclusive rights necessary to provide the features they choose, particularly storage, technical processing and display. Public display occurs only for deliberately published content. Any additional advertising use requires separate permission.\nUsers may provide only content for which they hold the necessary rights. Third-party rights, especially copyright, personality and privacy rights, must be respected. The right of use generally ends upon deletion, subject to necessary technical backup periods and statutory obligations."
      ],
      [
        "§ 10 Community, guestbook, forum, messages and experience reports",
        "Where these features are enabled, the following rules apply: no unlawful, insulting, discriminatory, threatening or personality-rights-infringing contributions; no disclosure of others’ confidential data; no spam, unauthorised advertising, sale or sourcing offers for regulated consumer products or encouragement of dangerous or unlawful consumption.\nThese rules also apply to personal messages, contact requests and experience reports. Contact requests and messages must not be used for harassment, circumventing blocks or unwanted advertising. Private messages are intended for the designated participants; confidential messages must not be forwarded or published without the necessary authorisation. Removing a message from one’s own inbox does not necessarily mean it is deleted for the other person.\nPrivate experience reports are separate from public contributions. Publication may occur only after a separate deliberate approval. The current Preview allows preparation for publication but not public release of actual private reports. Before future publication, sensitive personal information, especially health data and information about third parties, must be removed. Experience reports reflect personal views and do not replace professional advice. Public content may be copied by others.\nUnlawful content or rule violations can be reported via the provider’s contact address. Reports should identify the content as precisely as possible and explain the objection. An electronic reporting procedure will be made available where legally required.\nAfter objective assessment and taking into account the severity of the violation, the provider may remove content, restrict its visibility, issue warnings or temporarily suspend accounts. Permanent suspensions may apply especially to serious or repeated violations. Affected persons generally receive reasons and an opportunity to respond, unless legal or compelling security grounds prevent this. Decisions may be submitted for review via the contact address."
      ],
      [
        "§ 11 Rights to the application and external content",
        "The original MVA source code and project components to which Patrick Christoph Dornfeld holds the rights are under the MIT licence. It permits use, modification and distribution of covered components while retaining copyright and licence notices. The licence file and notices of excluded third-party content are available in the main repository. Third-party material, including expressly identified course content and trademarks, is not licensed by it. The MIT licence does not grant write access to the official repository. Use of the online service and processing of personal data remain governed by these terms and the privacy policy.\nExternal links and sources are for information. The respective third-party terms apply to external services. The provider’s statutory responsibilities remain unaffected."
      ],
      [
        "§ 12 Availability, updates and changes",
        "MVA is in continuous development. Versions marked Preview or Alpha in particular may contain errors. Maintenance, security measures and technical disruptions may cause temporary restrictions. Statutory rights to contractual provision, updates and remedies remain unaffected.\nChanges to continuously provided digital products may be made for objective reasons, particularly to improve security, compatibility or usability or adapt to legal requirements, without additional costs. Users will be clearly informed. For adverse changes, statutory information, notice and termination rights apply, including § 327r BGB where applicable."
      ],
      [
        "§ 13 Liability",
        "The provider has unlimited liability for intent and gross negligence, culpable injury to life, body or health, assumed guarantees and cases of mandatory statutory liability.\nFor ordinary negligence involving breach of essential contractual obligations, liability is limited to foreseeable damage typical of the contract. Essential obligations are those whose fulfilment makes proper performance possible and on whose fulfilment users may ordinarily rely. Otherwise liability for ordinary negligence is excluded to the extent permitted by law.\nMandatory claims, including under data protection and digital product law, remain unaffected. This also applies to data loss."
      ],
      [
        "§ 14 Termination and data export",
        "The user contract runs for an indefinite period. Users may terminate it at any time without notice, for accounts e.g. via the available deletion feature or by contacting the provider. The provider may terminate ordinarily with at least 30 days’ notice. Extraordinary termination for good cause remains unaffected.\nIn the event of ordinary termination by the provider, users receive a reasonable opportunity to back up data before access ends. Statutory rights to data delivery and deletion remain. Further processing is governed by the privacy policy and statutory duties."
      ],
      [
        "§ 15 Changes to terms and final provisions",
        "Contract changes are communicated transparently and generally require user consent unless a legal basis allows changes without consent. Silence is not acceptance.\nGerman law applies. Mandatory consumer protection rules of the state of habitual residence remain unaffected. Statutory jurisdiction applies. If a provision is invalid, statutory rules apply in its place; the rest of the contract continues as provided by law."
      ],
      [
        "Draft 0.2 · 23 December 2026",
        "Before publication, the actual conclusion of contracts, provision of terms and the text in particular must be legally reviewed."
      ]
    ],
    "datenschutz": [
      [
        "Privacy policy"
      ],
      [
        "Important notice about the Preview",
        "This working draft describes the technology currently known. The outstanding matters below must be resolved before general release. Please do not use real sensitive data during testing. The policy alone does not replace any required explicit consent."
      ],
      [
        "1. Controller",
        "Patrick Christoph Dornfeld, My Vaping Adventure. See the legal notice for the postal address. Contact: myvapingadventure@gmail.com."
      ],
      [
        "2. Website and hosting",
        "The Preview is provided via GitHub Pages. When a page is accessed, technically necessary connection data such as IP address, time, requested resources and browser information are transmitted to the hosting service. Embedded external resources may also transmit connection data to their provider. The purpose is to provide and secure the service; intended legal basis: Art. 6(1)(f) GDPR. See GitHub’s privacy statement."
      ],
      [
        "2a. Page view counters on the Preview information site and app overview",
        "When accessing the information home page and when first opening the app overview per loaded app document, separate total counters in the separate Supabase test project are incremented. They measure page views, not distinct persons. Theme changes, language changes and internal re-rendering do not additionally increment the app counter. The counter uses no tracking cookies, persistent visitor identifiers, account or diary data; it stores only totals and aggregate data to limit automated requests. Technically necessary HTTPS connections transmit connection data such as IP addresses to Supabase; the provider’s technical logs are separate from this. Review of the legal basis, provider logs and retention periods remains part of the outstanding privacy review before general release. See Supabase’s privacy information."
      ],
      [
        "Open-source software and independent copies",
        "MVA’s own source code is publicly available under the MIT licence. This does not publish diary, account or cloud data; these do not belong in the source-code repository. The licence does not alter what data MVA processes when the official site is used. Anyone operating a modified copy (fork) acts independently; their own privacy information applies. The MIT licence and excluded third-party materials are described in the main repository."
      ],
      [
        "3. Local use",
        "The diary can be used without a cloud account. Entries, devices, varieties, photos, learning progress, settings and personal reflections are stored in the browser (Local Storage and IndexedDB). Local mode does not mean that the website makes no internet connections. For strictly necessary device storage, § 25(2)(2) TDDDG may apply; other access may require consent. Local data may be lost if browser data is deleted."
      ],
      [
        "4. Optional cloud account",
        "MVA uses Supabase for sign-in, synchronisation and storage. Data processed includes email address, account ID, authentication and session data, technical metadata, and encrypted saves and potentially media. The login password is processed for authentication; it is distinct from encrypted diary content. Intended legal basis for processing necessary for the requested account feature: Art. 6(1)(b) GDPR. See Supabase’s privacy information. The specific region, processing agreements, subprocessors and deletion periods remain to be confirmed."
      ],
      [
        "5. Particularly sensitive information",
        "Consumption diary, wellbeing, symptoms and personal goals may contain health data within Art. 9 GDPR. Where MVA processes such data, an appropriate legal basis under Art. 6 and an exception under Art. 9 are required before processing. Separate explicit, revocable consent under Art. 6(1)(a) and Art. 9(2)(a) is planned for voluntary cloud processing; technical implementation and documentation remain to be reviewed. Merely creating an account does not constitute such consent. Withdrawal takes effect for the future. Please do not publish sensitive information in public areas."
      ],
      [
        "6. Contact, guestbook and forum",
        "Enquiries may be sent by email or contact form. Name (optional or required depending on the form), email address, where applicable topic, subject, message, receipt time and processing status are processed to respond to and manage enquiries. Depending on the enquiry, the legal basis is Art. 6(1)(b) or Art. 6(1)(f) GDPR (legitimate interest in communication and processing enquiries). Both forms send data via HTTPS to a separate message table in the production Supabase project. The authorised operator can read, manage and delete messages. Replies may be sent by email, potentially involving Gmail and the respective mail provider. Do not send health data, passwords or diary contents. Messages are generally needed only for as long as processing and legitimate retention grounds require. The daily production deletion routine is configured: completed messages without a retention hold are deleted after 90 days. Deletion conditions were successfully simulated using six synthetic cases; the first automatic run remains to be verified. The primary production database is in Ireland (eu-west-1), the test database in Stockholm (eu-north-1). Other processing locations are not excluded. Backup periods and contractual safeguards remain to be verified. Justified retention holds must be regularly reviewed. See Supabase’s data processing terms.\nSpam protection: Cloudflare Turnstile (Cloudflare, Inc.) is used on the contact form page. Technical signals, including IP address, browser information and TLS characteristics, are processed to detect automated access. MVA transmits a verification token for server-side validation; message contents are not sent to the Turnstile verification endpoint. Art. 6(1)(f) GDPR may apply to abuse prevention. Cloudflare describes itself as a processor for providing protection and as an independent controller for improving its own bot detection. See the Turnstile Privacy Addendum.\nThe guestbook and forum may process names or display names, posts, account IDs and moderation information. Approved contributions may be publicly accessible. The purposes are the requested exchange and moderation (Art. 6(1)(b) or (f) GDPR). Public posts are not equivalent to the private encrypted diary."
      ],
      [
        "6a. Personal inbox and contact requests",
        "In the Preview, the community is tested for authorised test accounts. The feature processes account ID, display name (nickname), privacy settings, contact requests and status, blocks, messages (subject, body, sender, recipient, timestamps and possibly read status), official MVA messages, and potentially reports and their reasons. Other members see the nickname and information needed for the chosen communication, not automatically the email address or private diary data. Contact requests can be disabled, contacts removed and members blocked. Read receipts are configurable. Messages are intended for the designated participants; authorised parties may require access when a report is made or abuse review is necessary.\nProcessing takes place through the community interface in the Supabase project. Art. 6(1)(b) GDPR may apply to the requested communications feature; Art. 6(1)(f) GDPR may apply to security and abuse prevention following a balancing of interests. Messages do not use the private diary’s password-based encryption. Do not send health data, credentials, confidential information about others or diary contents. Removing a message from one’s own inbox does not necessarily delete the other person’s copy. Retention, final deletion, report processing, access roles and legal bases must be definitively reviewed before general release. The contact form’s 90-day rule does not automatically apply to community messages."
      ],
      [
        "6b. Experience reports",
        "Private experience reports contain a title, date, category, text and technical identifiers or modification timestamps. Depending on the chosen storage mode, they are stored locally or as part of private settings in the encrypted cloud save. They are not part of the community inbox. The notices on local storage, cloud and particularly sensitive information in sections 3–5 apply accordingly. When preparing a possible publication, a separate copy is displayed; the preview does not transmit the private report to a public interface. Publication of actual private reports is not currently enabled.\nFuture publication requires separate deliberate approval, clear information about visibility, recipients, moderation, legal basis, retention and deletion options. Health data and identifying details should not be published. Publicly displayed material can be copied by others; subsequent deletion at MVA cannot retrieve these copies. Privacy and moderation procedures for public reports remain to be reviewed before release."
      ],
      [
        "7. Voluntary project support via PayPal",
        "MVA remains free. Voluntary payments without consideration are made through an external payment link to PayPal (Europe) S.à r.l. et Cie, S.C.A., Luxembourg. A connection to the payment site is established only when the link is opened. Depending on payment method and availability, PayPal, Apple Pay or debit and credit cards may be offered. PayPal and any involved payment providers process data necessary for payment under their own privacy policies. MVA does not collect card numbers or payment credentials through this link or transmit diary content.\nThe operator may receive transaction information in the business account such as name, amount, date, transaction identifier and payment status. These are processed for payment allocation, responding to enquiries and, where applicable, tax and accounting obligations. Possible legal bases include Art. 6(1)(f) GDPR (legitimate interest in proper processing and documentation), (c) for statutory duties and potentially (b) for contractual necessity. Retention periods depend on purpose and applicable statutory duties; the precise classification remains to be checked. See PayPal’s privacy policy."
      ],
      [
        "8. Recipients and transfers to third countries",
        "Depending on the chosen feature, recipients may include GitHub, Supabase, Cloudflare (contact form), email services and PayPal. Processing outside the EEA cannot be excluded. Specific roles, agreements under Art. 28 GDPR and any safeguards under Art. 44 et seq. GDPR remain to be documented. Exclusive storage in Germany or the EU is not guaranteed."
      ],
      [
        "9. Retention, export and deletion",
        "Local data generally remains until deleted in the browser. Cloud data is required to provide the account; specific retention and backup periods and complete account deletion remain to be verified. Direct deletion and access requests to the controller. Statutory retention duties may prevent immediate deletion. JSON and CSV exports may contain sensitive data and are managed by the user. Signing out is not the same as deletion."
      ],
      [
        "10. Your rights",
        "Subject to statutory conditions, you have rights to access (Art. 15), rectification (Art. 16), erasure (Art. 17), restriction (Art. 18), data portability (Art. 20), objection (Art. 21) and withdrawal of consent (Art. 7 GDPR). You may lodge a complaint with a data protection supervisory authority (Art. 77), for example the LfDI Baden-Württemberg. Local self-reflection does not serve any legally significant automated decision; final review of all features remains outstanding."
      ],
      [
        "11. Outstanding reviews before release",
        "Explicit consent and withdrawal for sensitive cloud data; actual hosting region and contracts; complete list of recipients and resources; deletion and retention concept; account and media deletion; review of device access and possible tracking; community access and deletion concept including reports; separate legal bases and release procedure for public experience reports; assessment of the need for a data protection impact assessment and a data protection officer. This working draft is not confirmation of GDPR compliance."
      ]
    ]
  },
  "fr": {
    "impressum": [
      [
        "Mentions légales",
        "Version de travail pour la Preview. Le formulaire de contact direct est relié à la boîte de réception de production et a été testé avec succès."
      ],
      [
        "Document encore incomplet",
        "Les coordonnées du fournisseur et de contact sont renseignées. La responsabilité éditoriale et les informations fiscales ont été clarifiées. Les tests techniques du formulaire de contact sont terminés. La validation juridique finale reste à effectuer."
      ],
      [
        "Fournisseur",
        "My Vaping Adventure\nPatrick Christoph Dornfeld\nAn der alten Weberei 9a\n79206 Breisach\nAllemagne"
      ],
      [
        "Contact",
        "E-mail : myvapingadventure@gmail.com\nOutre l’adresse e-mail, le formulaire de contact direct permet de joindre la boîte de réception de production protégée."
      ],
      [
        "Responsabilité éditoriale",
        "Responsable des contenus éditoriaux conformément au § 18, al. 2 MStV : Patrick Christoph Dornfeld, adresse ci-dessus.\nLes informations supplémentaires sur un registre, une autorité de surveillance ou une réglementation professionnelle ne doivent être indiquées que si elles concernent effectivement le fournisseur."
      ],
      [
        "Informations complémentaires",
        "Cette version de travail ne remplace pas des mentions légales définitivement vérifiées. La politique de confidentialité et les conditions d’utilisation sont préparées séparément."
      ]
    ],
    "datensicherheit": [
      [
        "Fiche de sécurité des données"
      ],
      [
        "En bref",
        "Vous choisissez entre le stockage local et le cloud facultatif. Le journal privé est séparé des espaces communautaires publics. La Preview est en développement ; aucun audit de sécurité indépendant n’a été réalisé."
      ],
      [
        "Code source public et copies",
        "Le code source propre à MVA est public sous licence MIT. Cela facilite son examen et sa vérification indépendante, mais ne constitue ni un audit de sécurité ni une garantie d’absence d’erreurs. La licence autorise les copies modifiées et les forks ; elle ne confère aucun accès en écriture au dépôt officiel ni accès aux données du journal ou du cloud. Pour les entrées sensibles, utilisez uniquement le site officiel MVA ; pour une copie, vérifiez qui l’exploite et quelles modifications ont été apportées. Les contenus tiers sont exclus de la licence MIT."
      ],
      [
        "Stockage local",
        "Local Storage et IndexedDB stockent les données dans le navigateur. Les sauvegardes volumineuses peuvent se trouver dans IndexedDB. Les données locales du journal ne doivent pas être considérées comme systématiquement chiffrées. Le verrouillage de l’appareil, des profils de navigateur distincts et des exports sécurisés sont importants. L’effacement des données du navigateur ou la perte de l’appareil peut détruire les données."
      ],
      [
        "Cloud et chiffrement",
        "Le code source examiné utilise Web Crypto avec AES-GCM (256 bits) et PBKDF2 avec SHA-256 et 600 000 itérations pour la dérivation de clé à partir du mot de passe. Des vecteurs d’initialisation aléatoires sont utilisés pour le chiffrement. Selon le format de stockage, des enveloppes de clés chiffrées et des codes de récupération existent. L’application chiffre les sauvegardes privées avant le téléversement. Les données d’authentification, les métadonnées techniques et les contributions publiques ne sont pas entièrement couvertes. La confidentialité absolue à l’égard de toutes les parties n’est pas garantie."
      ],
      [
        "Nouveau stockage cloud",
        "La Preview expérimente des groupes de données distincts : journal, appareils, variétés, photos, progression Adventure, Vapotage contrôlé et paramètres. Les médias peuvent être gérés séparément. Les contrôles de révision, vérifications par relecture et copies de récupération visent à éviter la perte et l’écrasement des données. L’ouverture à tous les comptes et l’efficacité réelle des contrôles d’accès côté serveur restent à confirmer."
      ],
      [
        "Connexion et déconnexion",
        "Supabase Auth gère la connexion. Le cloud utilise HTTPS. L’association au compte et les restrictions d’accès côté serveur sont des mesures de protection essentielles. La déconnexion vise à mettre fin à l’accès cloud actif ; elle ne garantit pas automatiquement la suppression de toutes les copies locales. N’utilisez pas de données sensibles sur des appareils partagés."
      ],
      [
        "Sauvegardes et récupération",
        "Créez régulièrement des sauvegardes JSON et conservez-les en lieu sûr. CSV sert à l’analyse et ne constitue pas nécessairement une sauvegarde complète. Les exports peuvent contenir des informations personnelles non chiffrées. Conservez les codes de récupération séparément du mot de passe et ne les communiquez jamais par e-mail. La perte des éléments de clé peut rendre définitivement inaccessibles les données chiffrées."
      ],
      [
        "Soutien volontaire du projet",
        "Le bouton de soutien ouvre la page de paiement externe PayPal. MVA n’intègre ni formulaire de paiement PayPal ni SDK de paiement et ne stocke pas de données de carte ou d’identifiants PayPal via ce lien. Le compte professionnel doit être géré séparément des données du journal. L’authentification multifacteur et l’accès restreint aux transactions sont recommandés ; leur configuration reste à confirmer."
      ],
      [
        "Boîte de contact et protection antispam",
        "Les formulaires de contact de l’application Preview et du site d’information, testés avec succès, transmettent les messages par HTTPS à une table distincte dans le projet Supabase de production. La vérification Cloudflare Turnstile côté serveur, la validation des champs et les limites de volume visent à réduire les envois automatisés et abusifs. Les comptes publics et les comptes ordinaires connectés n’ont pas d’accès direct en lecture à la table ; le serveur contrôle l’autorisation de l’exploitant. La page d’administration ne conserve pas durablement sa session dans le navigateur. Les messages ne sont pas chiffrés avec le chiffrement de bout en bout du journal fondé sur le mot de passe. L’exploitant peut les lire et les supprimer pour leur traitement. La suppression quotidienne en production des messages traités, sans mesure de conservation, après 90 jours est configurée. Six cas simulés ont réussi ; la première exécution automatique et la vérification finale de sécurité restent à effectuer. La base principale de production se trouve en Irlande (eu-west-1), celle de test à Stockholm (eu-north-1) ; d’autres lieux de traitement ne sont pas exclus. Ne transmettez pas de données sensibles."
      ],
      [
        "Messagerie communautaire et demandes de contact",
        "La messagerie personnelle est une fonction communautaire distincte pour les comptes de test autorisés. Les demandes passent par une interface authentifiée ; l’association aux comptes et contacts, les blocages, les autorisations côté serveur et les limites de volume visent à restreindre les accès non autorisés et les abus. Les messages ne bénéficient pas du chiffrement de bout en bout du journal fondé sur le mot de passe. Un signalement peut nécessiter un examen autorisé du contenu signalé. La suppression d’un message de sa propre boîte se distingue de sa suppression définitive côté serveur. Un examen complet des contrôles d’accès, des règles de suppression, des journaux techniques et des droits de modération est nécessaire avant l’ouverture générale."
      ],
      [
        "Témoignages privés et publics",
        "Les témoignages privés sont stockés dans les paramètres privés de la sauvegarde locale ou cloud chiffrée correspondante. La préparation d’une publication crée une copie distincte en mémoire de travail ; les véritables témoignages privés n’y sont actuellement pas publiés. Le test de publication séparé ne correspond pas au stockage des données personnelles. Lors d’une ouverture ultérieure, les contenus publics devront être stockés séparément et des règles claires de visibilité, de validation, de modération et de suppression devront être mises en œuvre. Les témoignages privés peuvent faire partie des sauvegardes personnelles ; protégez-les en conséquence."
      ],
      [
        "Limites de sécurité et vérifications en attente",
        "Aucune protection contre les appareils compromis, les extensions malveillantes, les logiciels malveillants ou le code fourni manipulé ne peut être garantie. Restent notamment à vérifier : l’audit de sécurité indépendant, les contrôles d’accès de production, la suppression complète, les tests de régression des médias et multi-appareils, les procédures de panne et de récupération ainsi que les mesures organisationnelles documentées. Aucune certification ni conformité complète au RGPD n’est revendiquée."
      ],
      [
        "Signaler un problème de sécurité",
        "Contact : myvapingadventure@gmail.com. Décrivez le problème sans mots de passe, codes de récupération ou contenus privés du journal."
      ]
    ],
    "agb": [
      [
        "Conditions générales d’utilisation",
        "Version de travail pour examen interne."
      ],
      [
        "Projet – non encore publié",
        "Cette page présente un projet de travail, et non des conditions d’utilisation définitivement adoptées. L’écran d’inscription de la Preview est également un formulaire provisoire et ne crée pas de compte."
      ],
      [
        "§ 1 Fournisseur et champ d’application",
        "Le fournisseur de My Vaping Adventure (MVA) est Patrick Christoph Dornfeld, adresse de signification indiquée dans les mentions légales, e-mail : myvapingadventure@gmail.com, et formulaire de contact. Ces conditions s’appliquent à l’utilisation de l’application web, y compris ses pages d’information et les fonctions proposées.\nLes accords individuels contraires prévalent. Les droits impératifs des consommateurs restent inchangés."
      ],
      [
        "§ 2 Objet et étendue des services",
        "MVA sert à la documentation personnelle, à la réflexion et à l’information sur le vapotage et les formes de consommation apparentées. L’offre peut inclure un journal, la gestion des appareils et variétés, des analyses, des contenus pédagogiques, la planification d’objectifs, un stockage local, un cloud facultatif et des fonctions communautaires. Les fonctions effectivement activées et décrites font foi.\nMVA suit le principe « Informer plutôt que diaboliser ». L’application vise à favoriser des décisions éclairées, non à inciter à commencer, augmenter ou reprendre la consommation. MVA ne vend ni ne sert d’intermédiaire pour les produits de consommation concernés."
      ],
      [
        "§ 3 Participation et conclusion du contrat",
        "L’application est réservée aux personnes âgées de 18 ans au moins. Les utilisateurs doivent répondre honnêtement à la vérification d’âge. Un compte n’est nécessaire que pour les fonctions exigeant une connexion.\nPour les fonctions soumises à inscription, le contrat d’utilisation est conclu par la finalisation de l’inscription et l’acceptation expresse des présentes conditions ; pour l’utilisation sans compte, par l’acceptation expresse avant l’utilisation des fonctions concernées. Les conditions sont accessibles avant la conclusion du contrat et peuvent être sauvegardées."
      ],
      [
        "§ 4 Coûts et soutien volontaire",
        "L’utilisation actuellement proposée est gratuite. Les versements volontaires ne sont pas une condition d’utilisation et ne donnent aucun droit à des fonctions supplémentaires ou à un traitement préférentiel. Les prestataires de paiement peuvent avoir leurs propres conditions. La déductibilité fiscale n’est pas garantie.\nLes offres supplémentaires payantes exigent un accord exprès distinct. L’usage gratuit n’est pas automatiquement converti en abonnement payant."
      ],
      [
        "§ 5 Compte utilisateur et identifiants",
        "Les utilisateurs protègent leurs identifiants contre l’accès de tiers et informent le fournisseur en cas de suspicion d’abus. Les comptes ne peuvent être transférés à des tiers sans l’accord du fournisseur. Les informations d’inscription doivent être exactes et à jour lorsque nécessaire.\nLe fournisseur ne demande pas aux utilisateurs de transmettre leur mot de passe ou clé de récupération par e-mail."
      ],
      [
        "§ 6 Stockage, sauvegarde et confidentialité",
        "Selon la fonction choisie, les données sont stockées localement sur l’appareil ou dans le cloud facultatif. Les données locales peuvent être perdues, notamment lors de l’effacement des données du navigateur ou de la perte de l’appareil. Les utilisateurs doivent utiliser régulièrement les fonctions d’export et de sauvegarde proposées et conserver en sécurité les informations de récupération. Les obligations légales du fournisseur en matière de sécurité des données et de responsabilité restent inchangées.\nLa perte des identifiants ou des clés peut rendre impossible la récupération de données chiffrées. Les fonctionnalités concrètes et possibilités de récupération sont expliquées dans l’application.\nLa politique de confidentialité distincte précise les données personnelles, les prestataires, durées de conservation, bases juridiques et droits des personnes concernées. Lorsqu’un consentement est nécessaire, il est recueilli séparément. L’acceptation de ces conditions ne remplace pas un consentement au titre de la protection des données."
      ],
      [
        "§ 7 Informations de santé et responsabilité personnelle",
        "Les contenus pédagogiques, calculateurs, statistiques et programmes d’objectifs servent à l’information générale et à la réflexion personnelle. Ils ne remplacent ni un diagnostic médical, ni un conseil médical individualisé, ni une thérapie ou un traitement des addictions. Aucun effet sur la santé ni résultat déterminé n’est garanti.\nLa nicotine et d’autres substances psychoactives peuvent entraîner une dépendance et des risques pour la santé. En cas de symptômes ou de questions concernant le traitement, sollicitez un avis professionnel. En cas d’urgence médicale aiguë, contactez les services d’urgence.\nLes utilisateurs respectent les lois applicables et les consignes de sécurité des fabricants. Les résultats des calculateurs doivent être vérifiés de manière indépendante avant utilisation pratique. Les règles légales de responsabilité restent inchangées."
      ],
      [
        "§ 8 Points, niveaux et fonctions ludiques",
        "Les points, niveaux ou distinctions virtuels, s’ils sont disponibles, servent à l’orientation et à la motivation pour documenter et réfléchir. Ils n’ont aucune valeur monétaire, ne sont pas convertibles en argent et ne donnent droit à aucune contrepartie réelle. Ils ne doivent pas récompenser une augmentation de la consommation."
      ],
      [
        "§ 9 Contenus des utilisateurs et droits d’utilisation",
        "Les utilisateurs conservent leurs droits sur leurs textes, images et autres contenus. Ils accordent à MVA uniquement les droits non exclusifs nécessaires aux fonctions choisies, notamment pour le stockage, le traitement technique et l’affichage. L’affichage public concerne uniquement les contenus publiés volontairement. Toute utilisation publicitaire supplémentaire nécessite une autorisation distincte.\nLes utilisateurs ne peuvent fournir que des contenus pour lesquels ils disposent des droits nécessaires. Les droits des tiers, notamment d’auteur, de la personnalité et de protection des données, doivent être respectés. Le droit d’utilisation prend en principe fin à la suppression, sous réserve des périodes de sauvegarde technique nécessaires et des obligations légales."
      ],
      [
        "§ 10 Communauté, livre d’or, forum, messagerie et témoignages",
        "Lorsque ces fonctions sont activées, les règles suivantes s’appliquent : pas de contenus illicites, insultants, discriminatoires, menaçants ou portant atteinte aux droits de la personnalité ; pas de divulgation des données confidentielles d’autrui ; pas de spam, publicité non autorisée, offres de vente ou d’approvisionnement de produits réglementés, ni incitation à une consommation dangereuse ou illicite.\nCes règles s’appliquent également aux messages personnels, demandes de contact et témoignages. Les demandes de contact et les messages ne doivent pas servir au harcèlement, au contournement de blocages ou à la publicité non souhaitée. Les messages privés sont destinés aux participants concernés ; un message confidentiel ne doit pas être transmis ou publié sans l’autorisation requise. Retirer un message de sa boîte de réception ne signifie pas nécessairement qu’il est supprimé chez l’autre personne.\nLes témoignages privés sont distincts des contributions publiques. La publication ne peut intervenir qu’après une validation distincte et volontaire. La Preview actuelle permet de préparer une publication mais pas de rendre publics de véritables témoignages privés. Avant une publication ultérieure, il convient de retirer les données personnelles sensibles, notamment les données de santé et les informations relatives à des tiers. Les témoignages reflètent des opinions personnelles et ne remplacent pas un avis professionnel. Des tiers peuvent copier les contenus publics.\nLes contenus illicites ou violations des règles peuvent être signalés à l’adresse de contact du fournisseur. Le signalement doit identifier aussi précisément que possible le contenu concerné et expliquer le motif de contestation. Une procédure de signalement électronique sera mise à disposition lorsque la loi l’exige.\nAprès examen objectif tenant compte de la gravité du manquement, le fournisseur peut retirer des contenus, limiter leur visibilité, émettre des avertissements ou suspendre temporairement des comptes. Des suspensions permanentes peuvent notamment intervenir en cas de manquements graves ou répétés. Les personnes concernées reçoivent en principe une motivation et la possibilité de répondre, sauf motifs légaux ou impératifs de sécurité contraires. Les décisions peuvent faire l’objet d’une demande de réexamen via l’adresse de contact."
      ],
      [
        "§ 11 Droits sur l’application et contenus externes",
        "Le code source original de MVA et les éléments propres au projet dont Patrick Christoph Dornfeld détient les droits sont sous licence MIT. Elle permet l’utilisation, la modification et la redistribution des éléments couverts en conservant les mentions de copyright et de licence. Le fichier de licence et les indications relatives aux contenus tiers exclus sont disponibles dans le dépôt principal. Les contenus tiers, notamment les contenus de cours explicitement identifiés et les marques, ne sont pas couverts. La licence MIT n’accorde aucun accès en écriture au dépôt officiel. L’utilisation du service en ligne et le traitement des données personnelles restent régis par ces conditions et la politique de confidentialité.\nLes liens et sources externes sont fournis à titre informatif. Les conditions des prestataires tiers s’appliquent à leurs services. Les responsabilités légales du fournisseur restent inchangées."
      ],
      [
        "§ 12 Disponibilité, mises à jour et modifications",
        "MVA évolue en permanence. Les versions identifiées comme Preview ou Alpha peuvent notamment contenir des erreurs. La maintenance, les mesures de sécurité et incidents techniques peuvent entraîner des restrictions temporaires. Les droits légaux à la fourniture conforme au contrat, aux mises à jour et aux recours restent inchangés.\nLes produits numériques fournis en continu peuvent être modifiés pour des raisons objectives, notamment pour améliorer la sécurité, la compatibilité ou l’ergonomie ou s’adapter à des exigences légales, sans frais supplémentaires. Les utilisateurs en sont informés clairement. En cas de modification défavorable, les droits légaux d’information, de délai et de résiliation s’appliquent, notamment le § 327r BGB lorsqu’il est applicable."
      ],
      [
        "§ 13 Responsabilité",
        "Le fournisseur répond sans limitation des actes intentionnels et de la négligence grave, des atteintes fautives à la vie, à l’intégrité physique ou à la santé, des garanties assumées et des cas de responsabilité légale impérative.\nEn cas de négligence simple portant sur une obligation contractuelle essentielle, la responsabilité est limitée au dommage prévisible et typique du contrat. Les obligations essentielles sont celles dont l’exécution permet la bonne réalisation du contrat et sur lesquelles l’utilisateur peut normalement compter. Pour le reste, la responsabilité pour négligence simple est exclue dans la mesure permise par la loi.\nLes droits impératifs, notamment en matière de protection des données et de produits numériques, restent inchangés. Cela vaut également pour la perte de données."
      ],
      [
        "§ 14 Résiliation et export des données",
        "Le contrat d’utilisation est à durée indéterminée. Les utilisateurs peuvent y mettre fin à tout moment sans préavis, pour un compte par exemple via la fonction de suppression disponible ou par message au fournisseur. Le fournisseur peut résilier ordinairement avec un préavis d’au moins 30 jours. Le droit à la résiliation extraordinaire pour motif grave reste inchangé.\nEn cas de résiliation ordinaire par le fournisseur, les utilisateurs disposent d’un délai raisonnable pour sauvegarder leurs données avant la fin de l’accès. Les droits légaux à la restitution et à la suppression des données subsistent. La suite du traitement est régie par la politique de confidentialité et les obligations légales."
      ],
      [
        "§ 15 Modification des conditions et dispositions finales",
        "Les modifications contractuelles sont communiquées de manière transparente et nécessitent en principe l’accord des utilisateurs, sauf si une base légale autorise une modification sans consentement. Le silence ne vaut pas acceptation.\nLe droit allemand s’applique. Les règles impératives de protection des consommateurs de l’État de résidence habituelle restent inchangées. Les règles légales de compétence juridictionnelle s’appliquent. Si une disposition est invalide, les dispositions légales s’y substituent ; le reste du contrat demeure applicable conformément à la loi."
      ],
      [
        "Projet 0.2 · 23 décembre 2026",
        "Avant publication, la conclusion effective du contrat, la mise à disposition des conditions et le texte doivent notamment faire l’objet d’une vérification juridique."
      ]
    ],
    "datenschutz": [
      [
        "Politique de confidentialité"
      ],
      [
        "Avis important sur la Preview",
        "Cette version de travail décrit la technologie actuellement connue. Les points ouverts ci-dessous doivent être résolus avant l’ouverture générale. N’utilisez pas de véritables données sensibles pendant les tests. Cette déclaration seule ne remplace pas un consentement explicite nécessaire."
      ],
      [
        "1. Responsable du traitement",
        "Patrick Christoph Dornfeld, My Vaping Adventure. Adresse postale : voir les mentions légales. Contact : myvapingadventure@gmail.com."
      ],
      [
        "2. Site web et hébergement",
        "La Preview est fournie via GitHub Pages. Lors de l’accès à une page, des données de connexion techniquement nécessaires, telles que l’adresse IP, l’heure, les ressources demandées et les informations du navigateur, sont transmises à l’hébergeur. Des ressources externes intégrées peuvent également transmettre des données de connexion à leur fournisseur. La finalité est la fourniture et la sécurisation du service ; base juridique envisagée : art. 6, par. 1, point f du RGPD. Voir la déclaration de confidentialité de GitHub."
      ],
      [
        "2a. Compteurs de pages vues du site d’information Preview et de l’aperçu de l’application",
        "Lors de l’accès à la page d’accueil d’information et de la première ouverture de l’aperçu de l’application par document chargé, des compteurs globaux distincts sont incrémentés dans le projet de test Supabase séparé. Ils comptent les pages vues, non les personnes distinctes. Les changements de thème, de langue et les réaffichages internes n’incrémentent pas davantage le compteur de l’application. Le compteur n’utilise ni cookies de suivi, ni identifiants persistants de visiteurs, ni données de compte ou de journal ; il stocke seulement le total et des données agrégées pour limiter les appels automatisés. La connexion HTTPS techniquement nécessaire transmet des données de connexion, comme l’adresse IP, à Supabase ; les journaux techniques du prestataire s’en distinguent. L’examen de la base juridique, des journaux du prestataire et de leurs durées de conservation reste à effectuer avant l’ouverture générale. Voir la politique de confidentialité de Supabase."
      ],
      [
        "Logiciel libre et copies indépendantes",
        "Le code source propre à MVA est public sous licence MIT. Cela ne publie pas les données du journal, des comptes ou du cloud ; elles ne font pas partie du dépôt de code source. La licence ne modifie pas les données traitées par MVA lors de l’utilisation du site officiel. Toute personne exploitant une copie modifiée (fork) agit de manière indépendante ; les informations de confidentialité de cet exploitant s’appliquent. La licence MIT et les contenus tiers exclus sont décrits dans le dépôt principal."
      ],
      [
        "3. Utilisation locale",
        "Le journal peut être utilisé sans compte cloud. Les entrées, appareils, variétés, photos, progression pédagogique, paramètres et réflexions personnelles sont stockés dans le navigateur (Local Storage et IndexedDB). Le mode local ne signifie pas que le site n’établit aucune connexion internet. Pour le stockage strictement nécessaire dans le terminal, le § 25, al. 2, n° 2 TDDDG peut s’appliquer ; d’autres accès peuvent nécessiter un consentement. Les données locales peuvent être perdues lors de l’effacement des données du navigateur."
      ],
      [
        "4. Compte cloud facultatif",
        "MVA utilise Supabase pour la connexion, la synchronisation et le stockage. Sont notamment traités l’adresse e-mail, l’identifiant du compte, les données d’authentification et de session, les métadonnées techniques, ainsi que les sauvegardes chiffrées et éventuellement les médias. Le mot de passe de connexion est traité pour l’authentification ; il se distingue des contenus chiffrés du journal. Base juridique envisagée pour le traitement nécessaire à la fonction de compte souhaitée : art. 6, par. 1, point b du RGPD. Voir les informations de confidentialité de Supabase. La région exacte, les accords de sous-traitance, les sous-traitants ultérieurs et les délais de suppression restent à confirmer."
      ],
      [
        "5. Informations particulièrement sensibles",
        "Le journal de consommation, le bien-être, les symptômes et les objectifs personnels peuvent contenir des données de santé au sens de l’art. 9 RGPD. Lorsque MVA traite de telles données, une base juridique appropriée au titre de l’art. 6 et une exception au titre de l’art. 9 sont nécessaires avant le traitement. Un consentement distinct, explicite et révocable au titre de l’art. 6, par. 1, point a et de l’art. 9, par. 2, point a est prévu pour le traitement cloud facultatif ; sa mise en œuvre technique et sa documentation restent à vérifier. La simple création d’un compte ne vaut pas ce consentement. Un retrait produit effet pour l’avenir. Ne publiez pas d’informations sensibles dans les espaces publics."
      ],
      [
        "6. Contact, livre d’or et forum",
        "Les demandes peuvent être adressées par e-mail ou via le formulaire de contact. Le nom (facultatif ou obligatoire selon le formulaire), l’adresse e-mail, le cas échéant le thème, l’objet, le message, la date de réception et l’état de traitement sont traités pour répondre aux demandes et les gérer. Selon la demande, la base juridique est l’art. 6, par. 1, point b ou f du RGPD (intérêt légitime à communiquer et traiter les demandes). Les deux formulaires transmettent les données via HTTPS à une table de messages distincte dans le projet Supabase de production. L’exploitant autorisé peut lire, gérer et supprimer les messages. Les réponses peuvent être envoyées par e-mail, avec la participation éventuelle de Gmail et du prestataire de messagerie concerné. Ne transmettez pas de données de santé, mots de passe ou contenus du journal. Les messages ne sont en principe nécessaires que pour la durée du traitement et des motifs légitimes de conservation. La routine quotidienne de suppression en production est configurée : les messages traités sans mesure de conservation sont supprimés après 90 jours. Les conditions de suppression ont été simulées avec succès sur six cas synthétiques ; la première exécution automatique reste à vérifier. La base principale de production se trouve en Irlande (eu-west-1), celle de test à Stockholm (eu-north-1). D’autres lieux de traitement ne sont pas exclus. Les durées de sauvegarde et garanties contractuelles restent à vérifier. Les mesures de conservation justifiées doivent être réexaminées régulièrement. Voir les conditions de sous-traitance de Supabase.\nProtection antispam : Cloudflare Turnstile (Cloudflare, Inc.) est utilisé sur la page du formulaire de contact. Des signaux techniques, notamment l’adresse IP, les informations du navigateur et les caractéristiques TLS, sont traités pour détecter les accès automatisés. MVA transmet un jeton de vérification pour le contrôle côté serveur ; les contenus des messages ne sont pas transmis à l’interface de vérification Turnstile. L’art. 6, par. 1, point f du RGPD peut servir de base à la prévention des abus. Cloudflare se décrit comme sous-traitant pour fournir cette protection et comme responsable indépendant pour améliorer sa propre détection des robots. Voir l’avenant de confidentialité Turnstile.\nLe livre d’or et le forum peuvent traiter des noms ou pseudonymes, contributions, identifiants de compte et informations de modération. Les contributions approuvées peuvent être accessibles publiquement. Les finalités sont les échanges souhaités et la modération (art. 6, par. 1, point b ou f du RGPD). Les contributions publiques ne sont pas assimilables au journal privé chiffré."
      ],
      [
        "6a. Messagerie personnelle et demandes de contact",
        "Dans la Preview, la communauté est testée pour les comptes de test autorisés. Cette fonction traite l’identifiant du compte, le pseudonyme, les paramètres de confidentialité, les demandes et statuts de contact, les blocages, les messages (objet, texte, expéditeur, destinataire, dates et éventuellement état de lecture), les messages officiels MVA ainsi que, le cas échéant, les signalements et leurs motifs. Les autres membres voient le pseudonyme et les informations nécessaires à la communication choisie, non automatiquement l’adresse e-mail ou les données privées du journal. Les demandes de contact peuvent être désactivées, les contacts supprimés et les membres bloqués. Les confirmations de lecture sont paramétrables. Les messages sont destinés aux participants concernés ; des personnes autorisées peuvent avoir besoin d’y accéder en cas de signalement ou d’examen nécessaire d’un abus.\nLe traitement s’effectue via l’interface communautaire dans le projet Supabase. L’art. 6, par. 1, point b du RGPD peut s’appliquer à la fonction de communication souhaitée ; le point f peut s’appliquer à la sécurité et à la prévention des abus après mise en balance des intérêts. Les messages n’utilisent pas le chiffrement du journal privé fondé sur le mot de passe. N’envoyez pas de données de santé, identifiants, informations confidentielles sur des tiers ou contenus du journal. Retirer un message de sa boîte ne supprime pas nécessairement la copie de l’autre personne. La conservation, la suppression définitive, le traitement des signalements, les rôles d’accès et bases juridiques doivent être vérifiés de manière définitive avant l’ouverture générale. La règle des 90 jours du formulaire de contact ne s’applique pas automatiquement aux messages communautaires."
      ],
      [
        "6b. Témoignages",
        "Les témoignages privés contiennent un titre, une date, une catégorie, un texte et des identifiants techniques ou dates de modification. Selon le mode choisi, ils sont stockés localement ou dans les paramètres privés de la sauvegarde cloud chiffrée. Ils ne font pas partie de la messagerie communautaire. Les dispositions sur le stockage local, le cloud et les informations particulièrement sensibles des sections 3 à 5 s’appliquent. Lors de la préparation d’une éventuelle publication, une copie distincte est affichée ; l’aperçu ne transmet pas le témoignage privé à une interface publique. La publication de véritables témoignages privés n’est pas encore activée.\nToute publication ultérieure exige une validation distincte et volontaire ainsi que des informations claires sur la visibilité, les destinataires, la modération, la base juridique, la durée de conservation et les possibilités de suppression. Les données de santé et les informations identifiantes ne devraient pas être publiées. Un affichage public peut être copié par des tiers ; une suppression ultérieure chez MVA ne peut pas récupérer ces copies. Les procédures de protection des données et de modération requises pour les témoignages publics restent à vérifier avant ouverture."
      ],
      [
        "7. Soutien volontaire du projet via PayPal",
        "MVA reste gratuit. Les versements volontaires sans contrepartie passent par un lien de paiement externe vers PayPal (Europe) S.à r.l. et Cie, S.C.A., Luxembourg. Une connexion au site de paiement n’est établie qu’à l’ouverture du lien. Selon le mode de paiement et la disponibilité, PayPal, Apple Pay ou les cartes de débit et de crédit peuvent être proposés. PayPal et les prestataires de paiement éventuellement impliqués traitent les données nécessaires conformément à leurs propres politiques de confidentialité. MVA ne collecte ni numéros de carte ni identifiants de paiement via ce lien et ne transmet aucun contenu du journal.\nL’exploitant peut recevoir sur le compte professionnel des informations transactionnelles telles que le nom, le montant, la date, l’identifiant de transaction et l’état du paiement. Elles sont traitées pour l’affectation des paiements, le traitement des questions et éventuellement le respect des obligations fiscales et comptables. Les bases juridiques possibles sont l’art. 6, par. 1, point f du RGPD (intérêt légitime au traitement et à la documentation corrects), le point c en cas d’obligation légale et éventuellement le point b en cas de nécessité contractuelle. Les durées de conservation dépendent de la finalité et des obligations légales applicables ; la qualification précise reste à vérifier. Voir la politique de confidentialité de PayPal."
      ],
      [
        "8. Destinataires et transferts vers des pays tiers",
        "Selon la fonction choisie, les destinataires peuvent notamment inclure GitHub, Supabase, Cloudflare (formulaire de contact), les services de messagerie et PayPal. Un traitement hors EEE n’est pas exclu. Les rôles précis, les contrats au titre de l’art. 28 RGPD et les garanties éventuelles au titre des art. 44 et suivants restent à documenter. Un stockage exclusivement en Allemagne ou dans l’UE n’est pas garanti."
      ],
      [
        "9. Conservation, export et suppression",
        "Les données locales subsistent en principe jusqu’à leur suppression dans le navigateur. Les données cloud sont nécessaires à la fourniture du compte ; les durées concrètes de conservation et de sauvegarde ainsi que la suppression complète du compte restent à vérifier. Adressez les demandes de suppression et d’accès au responsable du traitement. Les obligations légales de conservation peuvent s’opposer à une suppression immédiate. Les exports JSON et CSV peuvent contenir des données sensibles et sont gérés par l’utilisateur. Se déconnecter n’équivaut pas à supprimer."
      ],
      [
        "10. Vos droits",
        "Sous réserve des conditions légales, vous disposez de droits d’accès (art. 15), de rectification (art. 16), d’effacement (art. 17), de limitation (art. 18), de portabilité (art. 20), d’opposition (art. 21) et de retrait du consentement (art. 7 RGPD). Vous pouvez introduire une réclamation auprès d’une autorité de contrôle (art. 77), par exemple le LfDI du Bade-Wurtemberg. La réflexion personnelle locale ne sert pas à une décision automatisée ayant une portée juridique ; l’examen final de toutes les fonctions reste ouvert."
      ],
      [
        "11. Points à vérifier avant l’ouverture",
        "Consentement explicite et retrait pour les données sensibles dans le cloud ; région d’hébergement réelle et contrats ; liste complète des destinataires et ressources ; concept de suppression et de conservation ; suppression des comptes et médias ; examen de l’accès au terminal et des éventuelles fonctions de suivi ; concept d’accès communautaire et de suppression, y compris les signalements ; bases juridiques distinctes et processus de validation des témoignages publics ; évaluation de la nécessité d’une analyse d’impact et d’un délégué à la protection des données. Cette version de travail ne confirme pas la conformité au RGPD."
      ]
    ]
  }
};
