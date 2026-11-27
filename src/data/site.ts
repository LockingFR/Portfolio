export const site = {
  name: 'Nikolaz Voisson',
  email: 'contact@nikolazvoisson.com',
  github: 'https://github.com/LockingFR',
  linkedin: 'https://www.linkedin.com/in/nikolaz-voisson',
  origin: 'https://www.nikolazvoisson.com',
};

export const navigation = [
  { href: '/projets/', label: 'Projets' },
  { href: '/edinamic/', label: 'E-DInamic' },
  { href: '/about/', label: 'Parcours' },
  { href: '/contact/', label: 'Contact' },
];

export const projects = [
  {
    slug: 'jarvis-omega', name: 'JARVIS Omega', category: 'Orchestration & IA',
    summary: 'Un projet personnel pour organiser des missions, suivre leur progression et garder la main sur leur exécution.',
    image: 'jarvis', alt: 'Interface de démonstration de JARVIS avec son orbe et le panneau Conversation',
    caption: 'Prévisualisation JARVIS, données fictives',
    description: 'JARVIS Omega explore la manière de suivre et de piloter un travail délégué depuis une interface commune. La prévisualisation locale permet de parcourir le détail des missions, leurs étapes et leur compte rendu.',
    facts: [
      ['Suivre une mission', 'Le tableau de bord montre les demandes à approuver, les missions en file et leurs résultats.'],
      ['Garder la main', 'La démonstration permet de parcourir des scénarios d’approbation et d’arrêt d’urgence.'],
      ['Lire la preuve au bon niveau', 'Les scénarios illustrés utilisent des missions fictives et un exécuteur de laboratoire sans IA.'],
    ],
  },
  {
    slug: 'lanterne', name: 'Lanterne', category: 'Web & confidentialité',
    summary: 'Un lecteur de sauvegardes locales Signal qui déchiffre et affiche les conversations dans le navigateur.',
    image: 'lanterne', alt: 'Accueil de Lanterne avec son illustration et le début du lecteur de sauvegardes',
    caption: 'Accueil de Lanterne avec une sauvegarde fictive ouverte',
    description: 'Lanterne permet de rouvrir une sauvegarde locale Signal au format v2 avec sa clé de récupération. Le déchiffrement et la lecture se font dans le navigateur, sans envoyer la sauvegarde ni la clé à un serveur.',
    facts: [
      ['Parcourir une sauvegarde', 'Ouvrir les conversations, rechercher dans les messages et afficher les médias présents dans la sauvegarde.'],
      ['Conserver une conversation', 'Exporter une conversation en HTML autonome pour la relire localement.'],
    ],
    links: [
      { label: 'Ouvrir Lanterne', href: 'https://lanterne-backup.com/' },
      { label: 'Code sur GitHub', href: 'https://github.com/LockingFR/lanterne' },
    ],
  },
  {
    slug: 'taskboat', name: 'Taskboat', category: 'Web & portabilité',
    summary: 'Un outil d’export Microsoft To Do pour réutiliser ses listes dans Todoist, Obsidian ou un calendrier.',
    image: 'taskboat', alt: 'Accueil de Taskboat avec les options d’import et des listes fictives chargées',
    caption: 'Accueil de Taskboat avec un exemple de listes importées',
    description: 'Taskboat transforme un export JSON Microsoft Graph en listes de tâches réutilisables. La lecture du fichier et la génération des formats se font dans le navigateur.',
    facts: [
      ['Importer ses listes', 'Charger un fichier JSON issu de Microsoft Graph et sélectionner les listes à exporter.'],
      ['Choisir un format', 'Télécharger les tâches en JSON, CSV, CSV Todoist, Markdown ou ICS.'],
    ],
    links: [{ label: 'Code et documentation sur GitHub', href: 'https://github.com/LockingFR/taskboat' }],
  },
  {
    slug: 'n8n', name: 'Automatisations n8n', category: 'Workflows',
    summary: 'Un prototype de relais de messagerie avec un registre pour éviter les traitements en double.',
    description: 'J’ai conçu avec n8n un prototype qui relève des messages, vérifie ceux à relayer et utilise un registre pour éviter de traiter deux fois le même message. Les fichiers de projet comprennent une version de test et le workflow d’initialisation du registre.',
    facts: [],
  },
  {
    slug: 'picoamiibo-rp2040', name: 'PicoAmiibo-RP2040', category: 'Embarqué & outils desktop',
    summary: 'Un projet expérimental sur Raspberry Pi Pico avec un firmware RP2040 et un gestionnaire portable pour Windows.',
    image: 'pico', alt: 'Écran d’accueil du gestionnaire PicoAmiibo sur Windows',
    caption: 'Capture du gestionnaire Windows en profil de test',
    description: 'Le projet réunit un firmware pour le Raspberry Pi Pico original et un gestionnaire Windows qui charge des données locales et vérifie leur relecture sur le Pico.',
    facts: [
      ['Firmware et outil de bureau', 'Un projet qui relie microcontrôleur, interface USB et application de gestion.'],
      ['Versions et vérification', 'Le dépôt fournit le code, des versions téléchargeables, des sommes de contrôle et les résultats de validation propres à chaque version.'],
    ],
    links: [{ label: 'Code et releases sur GitHub', href: 'https://github.com/LockingFR/PicoAmiibo-RP2040' }],
  },
];

export const services = [
  { key: 'web', name: 'Création et refonte de sites', text: 'Site vitrine, page de présentation ou refonte complète, avec une navigation claire et une base accessible et rapide.' },
  { key: 'automatisation', name: 'Automatisation de tâches', text: 'Cartographier une tâche récurrente, relier vos outils et prévoir le traitement des exceptions.' },
  { key: 'ia', name: 'Intégration de solutions IA', text: 'Choisir un cas d’usage, cadrer les données traitées et intégrer une solution avec des points de validation humaine.' },
  { key: 'assistance', name: 'Assistance informatique', text: 'Diagnostiquer un problème, configurer un poste ou vous accompagner dans la prise en main de vos outils.' },
  { key: 'pc', name: 'Montage et optimisation PC', text: 'Définir une configuration adaptée à vos usages, assembler les composants ou identifier les améliorations utiles.' },
  { key: 'maintenance', name: 'Maintenance récurrente', text: 'Définir ce qui doit être suivi, la fréquence des interventions et les modalités d’assistance.' },
];

type ApprovedPrice = { amount: number; unit: string; taxLabel: string };
export const pricing: { publish: boolean; approved: Partial<Record<string, ApprovedPrice>> } = {
  publish: false,
  approved: {},
};

export function publishedPrice(key: string) {
  const price = pricing.publish ? pricing.approved[key] : undefined;
  if (!price) return '';
  const amount = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(price.amount);
  return `${amount} ${price.taxLabel} ${price.unit}`;
}
