// Configuration de la devise pour le SI Expert
export const CURRENCY_CONFIG = {
  // Devise principale : Dirham Marocain
  code: 'MAD',
  symbol: 'د.م.',
  name: 'Dirham Marocain',
  locale: 'fr-MA',
  
  // Formatage pour l'affichage
  format: (amount) => {
    return new Intl.NumberFormat('fr-MA', {
      style: 'currency',
      currency: 'MAD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  },
  
  // Formatage sans symbole pour les inputs
  formatInput: (amount) => {
    return new Intl.NumberFormat('fr-MA', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  },
  
  // Parse depuis un string
  parse: (value) => {
    // Remplacer les symboles et espaces
    const cleanValue = value.replace(/[^\d.-]/g, '');
    return parseFloat(cleanValue) || 0;
  }
};

// Constantes pour éviter les erreurs
export const CURRENCY_PLACEHOLDER = 'MAD';
export const CURRENCY_SYMBOL = 'د.م.';
export const CURRENCY_LOCALE = 'fr-MA';
