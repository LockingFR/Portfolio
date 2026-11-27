import { site } from './site';

const preview = process.env.VERCEL_ENV === 'preview';
const address = preview ? undefined : import.meta.env.EDITOR_PUBLIC_ADDRESS?.trim();
const phone = preview ? undefined : import.meta.env.EDITOR_PUBLIC_PHONE?.trim();

export const legal = {
  publisher: {
    name: site.name,
    email: site.email,
    details: address && phone ? { address, phone } : undefined,
  },
  host: {
    name: 'Vercel Inc.',
    address: '440 N Barranca Avenue #4133, Covina, CA 91723',
    phone: '+1 559 288 7060',
    legalContact: 'https://vercel.com/legal/dmca-policy',
  },
};
