import { site } from './site';

/**
 * Téléphone des mentions légales : la ligne pro (`EDITOR_PRO_PHONE`) dès qu’elle existe,
 * sinon le numéro actuel (`EDITOR_PUBLIC_PHONE`, variable Vercel Production). Jamais affiché en aperçu.
 */
const preview = process.env.VERCEL_ENV === 'preview';
const proPhone = preview ? '' : (import.meta.env.EDITOR_PRO_PHONE?.trim() || import.meta.env.EDITOR_PUBLIC_PHONE?.trim() || '');

export const legal = {
  publisher: {
    name: site.name,
    email: site.email,
    status: 'entrepreneur individuel',
    tradeName: 'Fowado',
    tradeUrl: 'https://fowado.fr/',
    siren: '933 152 886',
    rcs: 'RCS Saint-Malo 933 152 886',
    address: 'Apt 206, 9 rue Raoulet Brindjonc, 35430 Saint-Père-Marc-en-Poulet',
    phone: proPhone,
  },
  host: {
    name: 'Vercel Inc.',
    address: '440 N Barranca Avenue #4133, Covina, CA 91723',
    phone: '+1 559 288 7060',
    legalContact: 'https://vercel.com/legal/dmca-policy',
  },
};
