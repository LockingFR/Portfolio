import type { Language } from './locales';

type ProjectCopy = {
  category: string;
  status: string;
  summary: string;
  challenge: string;
  features: string[];
  choices: string;
  privacy: string;
  results: string[];
  alt?: string;
  caption?: string;
};

export type Project = {
  slug: string;
  name: string;
  englishName?: string;
  image?: string;
  stack: string[];
  links?: { href: string; label: Record<Language, string> }[];
  fr: ProjectCopy;
  en: ProjectCopy;
};

export const projects: Project[] = [
  {
    slug: 'jarvis-omega',
    name: 'JARVIS Omega',
    image: 'jarvis',
    stack: ['Python', 'JavaScript', 'WebAuthn', 'llama.cpp', 'whisper.cpp', 'Piper'],
    fr: {
      category: 'Orchestration & IA',
      status: 'Projet privé · préproduction et laboratoire',
      summary: 'Un espace de pilotage pour suivre les missions d’agents, valider les actions sensibles et garder une vue sur les équipements.',
      challenge: 'Quand plusieurs agents prennent en charge des tâches, il faut savoir ce qui est en cours, ce qui attend une décision et d’où vient un résultat. JARVIS Omega rassemble ces informations dans une interface de supervision.',
      features: [
        'Missions et demandes d’approbation avec étapes, états et comptes rendus. L’orchestration d’agents et l’isolation des missions ont été exercées avec des exécuteurs fictifs.',
        'Confirmation des actions sensibles par passkey. Le parcours de reconnexion conserve la page et le brouillon et la requête est à nouveau validée côté serveur.',
        'Vue des équipements et collecte de métriques par un agent Windows. Le code de collecte et les vues sont présents dans les sources examinées.',
        'Conversation avec un modèle local Qwen. La préproduction documente également un essai vocal avec transcription whisper.cpp et synthèse Piper, dont la qualité restait variable.',
        'Choix de routage vers un modèle distant et intégration via Raccourcis Siri présents dans la conception ou le code. L’usage réel de bout en bout reste à qualifier.',
      ],
      choices: 'Séparer l’interface, les autorisations et l’exécution permet de vérifier un parcours dans un état de test distinct. Le journal de mission aide à reprendre le suivi après une interruption. Les scénarios de reprise d’exécution disponibles reposent sur des exécuteurs fictifs.',
      privacy: 'Les actions sensibles sont revalidées côté serveur. Les missions en laboratoire s’exécutent dans des environnements séparés. Le projet et son infrastructure restent privés. Les visuels contiennent des données de démonstration.',
      results: [
        'La revue d’interface documente 108 contrôles réussis sur un serveur de test à état temporaire, dont la confirmation sensible et la restauration de session avec un authentificateur WebAuthn virtuel.',
        'Les rapports VM documentent des contrôles de séparation réussis sur des scénarios synthétiques. Les preuves consultées ne qualifient pas une exécution d’agents réels en production.',
        'L’essai vocal et le modèle local sont documentés en préproduction. La fiabilité Siri, le routage distant et la reprise d’agents réels n’ont pas été vérifiés sur une instance active pour ce portfolio.',
      ],
      alt: 'Interface hors ligne de JARVIS Omega, avec son orbe et le panneau Conversation',
      caption: 'Capture de la prévisualisation hors ligne avec des données fictives.',
    },
    en: {
      category: 'AI & orchestration',
      status: 'Private project · staging and lab',
      summary: 'A dashboard for tracking agent missions, approving sensitive actions and monitoring devices.',
      challenge: 'When several agents handle work, it helps to see what is running, what needs a decision and where a result came from. JARVIS Omega brings that context into a single dashboard.',
      features: [
        'Mission steps, approval requests, status and reports. Agent orchestration and mission isolation were exercised with simulated runners.',
        'Passkey confirmation for sensitive actions. Signing in again restores the page and draft, and the server revalidates the request.',
        'A device view and a Windows agent that collects metrics, both present in the reviewed source.',
        'Conversation with a local Qwen model. Staging notes also document a voice trial with whisper.cpp transcription and Piper speech synthesis, with variable quality.',
        'Remote model routing and Siri Shortcuts support are present in the design or code. End-to-end use still needs qualification.',
      ],
      choices: 'The interface, authorisation and execution are separate, so a flow can be exercised with its own test state. The mission log helps recover context after an interruption. Available execution recovery scenarios used simulated runners.',
      privacy: 'The server revalidates sensitive actions. Lab missions run in separated environments. The project and its infrastructure are private. Visuals use demonstration data.',
      results: [
        'An interface review records 108 successful checks on a test server with temporary state, including sensitive confirmation and session recovery with a virtual WebAuthn authenticator.',
        'VM reports document successful separation checks for synthetic scenarios. Those records do not qualify real agent execution in production.',
        'Staging notes cover voice and the local model. Siri, remote routing and real agent recovery were not verified against a live instance for this portfolio.',
      ],
      alt: 'Offline JARVIS Omega interface with the orb and conversation panel',
      caption: 'Screenshot of the offline preview with fictional data.',
    },
  },
  {
    slug: 'lanterne',
    name: 'Lanterne',
    image: 'lanterne',
    stack: ['JavaScript', 'Web Crypto', 'Protobuf', 'Service Worker'],
    links: [
      { href: 'https://lanterne-backup.com/', label: { fr: 'Ouvrir Lanterne', en: 'Open Lanterne' } },
      { href: 'https://github.com/LockingFR/lanterne', label: { fr: 'Code sur GitHub', en: 'Source on GitHub' } },
    ],
    fr: {
      category: 'Web & confidentialité',
      status: 'Site public · code ouvert',
      summary: 'Relire une sauvegarde locale Signal v2 directement dans son navigateur.',
      challenge: 'Une sauvegarde Signal est utile pour restaurer ses données. Retrouver une conversation précise demande un outil capable de lire la sauvegarde sans la transférer à un service tiers.',
      features: ['Ouverture avec la clé de récupération et affichage des conversations et médias disponibles.', 'Recherche dans les messages et export HTML autonome d’une conversation.', 'Lecture expérimentale de certaines sauvegardes déjà déchiffrées.'],
      choices: 'Un site statique confie le déchiffrement à Web Crypto et lit les structures nécessaires avec un parseur Protobuf minimal. Le Service Worker sert la consultation hors ligne après chargement.',
      privacy: 'La clé et la sauvegarde restent dans le navigateur. La politique de contenu limite les ressources tierces. Un export HTML contient les messages déchiffrés et doit être conservé comme un fichier privé.',
      results: ['Cinq contrôles repassés sur une copie isolée avec une sauvegarde fictive. Le texte et un média étaient lisibles, une mauvaise clé a été refusée et la console n’a signalé aucune erreur CSP.'],
      alt: 'Accueil de Lanterne, avec son illustration et le début du lecteur de sauvegardes',
      caption: 'Capture de Lanterne avec une sauvegarde fictive.',
    },
    en: {
      category: 'Web & privacy',
      status: 'Public website · open source',
      summary: 'Read a local Signal v2 backup directly in your browser.',
      challenge: 'A Signal backup lets people restore their data. Finding a specific conversation calls for a reader that can open the backup without uploading it to a third party.',
      features: ['Open a backup with its recovery key and browse conversations and available media.', 'Search messages and export a conversation as standalone HTML.', 'Experimental support for some already decrypted backup files.'],
      choices: 'A static site decrypts data with Web Crypto and reads the structures it needs with a small Protobuf parser. A service worker supports offline use after the site is loaded.',
      privacy: 'The recovery key and backup stay in the browser. A content security policy limits third-party resources. An HTML export contains decrypted messages and should be treated as private.',
      results: ['Five checks were rerun on an isolated copy with a synthetic backup. Text and media were readable, a wrong key was rejected and the browser reported no CSP errors.'],
      alt: 'Lanterne homepage with its illustration and the top of the backup reader',
      caption: 'Lanterne shown with a synthetic backup.',
    },
  },
  {
    slug: 'taskboat',
    name: 'Taskboat',
    image: 'taskboat',
    stack: ['JavaScript', 'JSON', 'CSV', 'iCalendar', 'Microsoft Graph'],
    links: [
      { href: 'https://github.com/LockingFR/taskboat', label: { fr: 'Code et documentation', en: 'Source and documentation' } },
    ],
    fr: {
      category: 'Web & portabilité',
      status: 'Code ouvert · import JSON vérifié',
      summary: 'Transformer des listes Microsoft To Do en formats réutilisables dans Todoist, Obsidian ou un calendrier.',
      challenge: 'Une liste de tâches perd de sa valeur si le changement d’outil oblige à la recopier. Taskboat propose un point de passage entre un export de données et plusieurs formats d’arrivée.',
      features: ['Import d’un JSON Microsoft Graph et sélection des listes à conserver.', 'Exports JSON, CSV, CSV Todoist, Markdown et ICS avec les champs pris en charge.', 'Réimport d’une sauvegarde Taskboat dans le navigateur.'],
      choices: 'Unifier les tâches importées avant de générer les différents formats limite les écarts entre les exports. Le JSON fournit un parcours utilisable même lorsque la connexion Microsoft est indisponible.',
      privacy: 'La lecture du fichier et la production des exports se font dans le navigateur. Le parcours JSON testé ne requiert ni compte Microsoft ni envoi du fichier à un serveur.',
      results: ['Onze vérifications repassées sur une copie isolée avec un exemple Graph fictif. Les cinq formats et le réimport ont été contrôlés. La connexion Microsoft n’était pas configurée sur cette copie.'],
      alt: 'Accueil de Taskboat avec les options d’import et des listes fictives chargées',
      caption: 'Import dans Taskboat avec des tâches fictives.',
    },
    en: {
      category: 'Web & data portability',
      status: 'Open source · JSON import tested',
      summary: 'Convert Microsoft To Do lists into formats for Todoist, Obsidian or a calendar.',
      challenge: 'Switching tools should not require retyping a task list. Taskboat bridges an exported data file and several destination formats.',
      features: ['Import Microsoft Graph JSON and choose the lists to keep.', 'Export to JSON, CSV, Todoist CSV, Markdown and ICS with supported fields.', 'Reimport a Taskboat backup in the browser.'],
      choices: 'A common representation for imported tasks keeps exports consistent across formats. The JSON route works even when Microsoft sign-in is unavailable.',
      privacy: 'The browser reads the input and generates the exports. The tested JSON workflow needs neither a Microsoft account nor a server upload.',
      results: ['Eleven checks were rerun on an isolated copy with a fictional Graph sample. All five formats and reimport were checked. Microsoft sign-in was not configured on that copy.'],
      alt: 'Taskboat homepage with import options and fictional lists loaded',
      caption: 'Taskboat import shown with fictional tasks.',
    },
  },
  {
    slug: 'n8n',
    name: 'Automatisations n8n',
    englishName: 'n8n automations',
    stack: ['n8n', 'JavaScript', 'IMAP', 'SMTP', 'Data Table'],
    fr: {
      category: 'Automatisation',
      status: 'Prototype privé · exports audités',
      summary: 'Un relais de messagerie qui vérifie les demandes et évite de traiter deux fois le même message.',
      challenge: 'Un relais qui reçoit plusieurs fois un message peut déclencher des envois en double. Il faut contrôler la demande et enregistrer son état avant de la relayer.',
      features: ['Lecture des messages entrants, validation par règles et relais conditionnel.', 'Table de suivi des demandes et workflow distinct d’initialisation du registre.', 'Version de test séparée pour vérifier des cas fictifs.'],
      choices: 'Le workflow de traitement et l’initialisation du registre sont séparés. Le passage par le registre permet de distinguer une nouvelle demande d’un message déjà pris en charge.',
      privacy: 'Le schéma omet les boîtes, les accès et les paramètres de messagerie. Aucun identifiant ou contenu d’e-mail réel n’est publié.',
      results: ['Lecture des exports de la version de test, du relais et de l’initialisation du registre. Les fichiers consultés étaient désactivés. Aucun envoi réel n’a été déclenché pendant la revue.'],
    },
    en: {
      category: 'Automation',
      status: 'Private prototype · exports reviewed',
      summary: 'A mail relay that checks requests and avoids processing a message twice.',
      challenge: 'A relay that receives the same email more than once can trigger duplicate sends. The workflow checks a request and records its state before forwarding it.',
      features: ['Read incoming messages, apply rules and forward only when conditions are met.', 'A request registry with a separate setup workflow.', 'A separate test version for fictional cases.'],
      choices: 'Processing and registry setup live in separate workflows. A registry check distinguishes new requests from messages already handled.',
      privacy: 'The diagram omits mailboxes, access details and mail settings. It contains no real email content or credentials.',
      results: ['The test, relay and registry setup exports were reviewed. The reviewed files were disabled. No real mail was sent during the review.'],
    },
  },
  {
    slug: 'picoamiibo-rp2040',
    name: 'PicoAmiibo-RP2040',
    image: 'pico',
    stack: ['C', 'RP2040', 'USB CDC', 'Python', 'Qt'],
    links: [
      { href: 'https://github.com/LockingFR/PicoAmiibo-RP2040', label: { fr: 'Code sur GitHub', en: 'Source on GitHub' } },
      { href: 'https://github.com/LockingFR/PicoAmiibo-RP2040/releases', label: { fr: 'Versions publiées', en: 'Published releases' } },
    ],
    fr: {
      category: 'Embarqué & desktop',
      status: 'Versions publiques · expérimental',
      summary: 'Un prototype de firmware pour le Raspberry Pi Pico original et un gestionnaire Windows portable.',
      challenge: 'Le microcontrôleur et le poste Windows ont des contraintes différentes. Le projet relie les deux et rend visible la vérification d’un transfert.',
      features: ['Firmware pour le Pico RP2040 et transfert via USB.', 'Bibliothèque locale dans le gestionnaire Windows et relecture des données stockées.', 'Versions du firmware et du gestionnaire distribuées avec leurs sommes de contrôle.'],
      choices: 'Le firmware et le gestionnaire sont versionnés séparément. La relecture permet de contrôler la donnée écrite sans tirer de conclusion sur la compatibilité des jeux.',
      privacy: 'Les fichiers de démo et de distribution ne contiennent ni données de tags, ni clés, ni fichiers de jeux. Les données importées par l’utilisateur restent locales.',
      results: ['Le dépôt documente des tests Qt et un démarrage du gestionnaire 1.1.1 sous Windows avec USB désactivé.', 'La relecture USB a été observée avec une version précédente. La qualification du firmware 0.1.2 sur console reste en attente dans le dépôt.'],
      alt: 'Accueil du gestionnaire Windows PicoAmiibo en profil de test',
      caption: 'Capture du gestionnaire portable en profil de test.',
    },
    en: {
      category: 'Embedded & desktop',
      status: 'Public releases · experimental',
      summary: 'Experimental firmware for the original Raspberry Pi Pico and a portable Windows manager.',
      challenge: 'The microcontroller and Windows desktop have different constraints. The project connects the two and makes it possible to verify what was transferred.',
      features: ['RP2040 Pico firmware and USB transfer.', 'A local library in the Windows manager and readback of stored data.', 'Firmware and manager releases distributed with checksums.'],
      choices: 'The firmware and manager are versioned separately. Readback checks the stored data without making claims about game compatibility.',
      privacy: 'Demo and release files contain no tag data, keys or game files. User-imported data stays local.',
      results: ['The repository records Qt tests and a Windows smoke test of manager 1.1.1 with USB disabled.', 'USB readback was observed with an earlier version. The repository still lists console qualification for firmware 0.1.2 as pending.'],
      alt: 'PicoAmiibo Windows manager home screen in the test profile',
      caption: 'Screenshot of the portable manager in its test profile.',
    },
  },
];
