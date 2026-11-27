export const site = {
  name: 'Nikolaz Voisson',
  email: 'contact@nikolazvoisson.com',
  github: 'https://github.com/LockingFR',
  linkedin: 'https://www.linkedin.com/in/nikolaz-voisson/',
  origin: 'https://www.nikolazvoisson.com',
};

export const services = [
  { key: 'web', name: 'Création et refonte de sites', text: 'Aider vos visiteurs à comprendre votre offre, trouver les informations utiles et prendre contact depuis leur téléphone.', example: 'Un site vitrine pour un artisan avec ses prestations, sa zone d’intervention et un accès direct au devis.' },
  { key: 'automatisation', name: 'Automatisation de tâches', text: 'Réduire les ressaisies et les oublis dans les tâches que vous répétez chaque semaine.', example: 'Regrouper les demandes d’un formulaire dans un tableau de suivi et avertir la bonne personne.' },
  { key: 'ia', name: 'Intégration de solutions IA', text: 'Utiliser l’IA sur une tâche précise, avec des règles sur les données et un contrôle humain des résultats.', example: 'Préparer un brouillon de réponse à partir d’une FAQ interne, à relire avant envoi.' },
  { key: 'assistance', name: 'Assistance informatique', text: 'Reprendre le travail après un problème et mieux comprendre comment éviter qu’il revienne.', example: 'Diagnostiquer un problème de messagerie ou configurer un nouveau poste.' },
  { key: 'pc', name: 'Montage et optimisation PC', text: 'Choisir une configuration adaptée à vos logiciels, à votre usage et à votre budget.', example: 'Identifier les éléments à remplacer pour fluidifier un poste de montage.' },
  { key: 'maintenance', name: 'Maintenance récurrente', text: 'Avoir un périmètre clair pour le suivi de votre site ou de vos outils.', example: 'Prévoir les mises à jour et contrôler régulièrement le fonctionnement du formulaire d’un site.' },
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
