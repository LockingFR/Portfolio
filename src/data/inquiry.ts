export const otherService = 'Autre / Je ne sais pas encore';

export const messages = {
  sent: 'Votre demande a été acceptée pour envoi.',
  preview: 'Le formulaire a été validé en mode aperçu. Aucun message n’a été envoyé.',
  invalid: 'Vérifiez les champs obligatoires, l’adresse e-mail et la longueur du message.',
  challenge: 'La vérification anti-spam a échoué. Attendez que la vérification soit terminée, puis réessayez.',
  forbidden: 'La demande doit être envoyée depuis le formulaire de ce site.',
  limited: 'Trop de demandes ont été faites. Attendez quelques minutes avant de réessayer.',
  unavailable: 'Le formulaire est momentanément indisponible. Réessayez plus tard.',
  quoteClosed: 'Les demandes de devis ouvriront à la reprise de l’activité E-DInamic.',
};

export const englishMessages: Record<keyof typeof messages, string> = {
  sent: 'Your message was accepted for sending.',
  preview: 'The form passed validation in local preview. No email was sent.',
  invalid: 'Check the required fields, the email address and the length of your message.',
  challenge: 'The spam check failed. Wait for the check to finish and try again.',
  forbidden: 'Send your request from this site’s contact form.',
  limited: 'Too many requests. Wait a few minutes and try again.',
  unavailable: 'The form is temporarily unavailable. Please try again later.',
  quoteClosed: 'Quote requests will reopen when E-DInamic resumes trading.',
};
