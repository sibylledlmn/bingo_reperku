// Liste des participants
// isPureAdmin = pas de grille, valide uniquement (Admin)
export const participants = [
  { id:  1, name: 'Lucas',    pin: '1847', isAdmin: false, isPureAdmin: false },
  { id:  2, name: 'Emma',     pin: '5293', isAdmin: false, isPureAdmin: false },
  { id:  3, name: 'Hugo',     pin: '7361', isAdmin: false, isPureAdmin: false },
  { id:  4, name: 'Léa',      pin: '4028', isAdmin: false, isPureAdmin: false },
  { id:  5, name: 'Théo',     pin: '9152', isAdmin: false, isPureAdmin: false },
  { id:  6, name: 'Camille',  pin: '3746', isAdmin: false, isPureAdmin: false },
  { id:  7, name: 'Axel',     pin: '6819', isAdmin: false, isPureAdmin: false },
  { id:  8, name: 'Inès',     pin: '2534', isAdmin: false, isPureAdmin: false },
  { id:  9, name: 'Maxime',   pin: '8067', isAdmin: false, isPureAdmin: false },
  { id: 10, name: 'Chloé',    pin: '4391', isAdmin: false, isPureAdmin: false },
  { id: 11, name: 'Antoine',  pin: '7625', isAdmin: false, isPureAdmin: false },
  { id: 12, name: 'Jade',     pin: '1483', isAdmin: false, isPureAdmin: false },
  { id: 13, name: 'Tom',      pin: '9270', isAdmin: false, isPureAdmin: false },
  { id: 14, name: 'Manon',    pin: '5038', isAdmin: false, isPureAdmin: false },
  { id: 15, name: 'Baptiste', pin: '2916', isAdmin: false, isPureAdmin: false },
  { id: 16, name: 'Lucie',    pin: '8374', isAdmin: false, isPureAdmin: false },
  { id: 17, name: 'Mathieu',  pin: '6150', isAdmin: false, isPureAdmin: false },
  { id: 18, name: 'Sarah',    pin: '3782', isAdmin: false, isPureAdmin: false, noPenalty: true },
  { id: 19, name: 'Julien',   pin: '7493', isAdmin: false, isPureAdmin: false },
  { id: 20, name: 'Alice',    pin: '1625', isAdmin: false, isPureAdmin: false },
  { id: 21, name: 'Romain',   pin: '4957', isAdmin: false, isPureAdmin: false },
  { id: 23, name: 'Sophie',   pin: '8213', isAdmin: false, isPureAdmin: false },
  { id: 22, name: 'Admin',    pin: '0000', isAdmin: true,  isPureAdmin: true  },
];

// difficulty: 1 = facile (1pt), 2 = moyen (2pts), 3 = difficile (3pts)
// requiresPhoto: true = la case nécessite une photo pour être validée
// mentions: prénoms cités dans la case — un joueur ne reçoit pas de case qui le mentionne
export const propositions = [
  // --- Facile (diff 1) ---
  { id:  1, text: 'Lucas danse avec un verre sur la tête',                            requiresPhoto: true,  difficulty: 1, mentions: ['Lucas'] },
  { id:  2, text: 'Emma enchaîne 10 stories Instagram d\'un même set',                requiresPhoto: false, difficulty: 1, mentions: ['Emma'] },
  { id:  3, text: 'Un verre est renversé',                                             requiresPhoto: false, difficulty: 1, mentions: [] },
  { id:  4, text: 'Hugo s\'endort à un endroit incongru',                             requiresPhoto: true,  difficulty: 1, mentions: ['Hugo'] },
  { id:  5, text: 'Un festivalier en tenue disco repéré',                              requiresPhoto: true,  difficulty: 1, mentions: [] },
  { id:  6, text: '1 personne reste sur la même scène toute la soirée',               requiresPhoto: false, difficulty: 1, mentions: [] },
  { id:  7, text: 'Quelqu\'un perd son briquet',                                      requiresPhoto: false, difficulty: 1, mentions: [] },
  { id:  8, text: 'Léa demande un câlin',                                             requiresPhoto: false, difficulty: 1, mentions: ['Léa'] },
  { id:  9, text: 'Théo propose un shot à tout le groupe',                            requiresPhoto: false, difficulty: 1, mentions: ['Théo'] },
  { id: 10, text: 'Go masculin torse nu sur la piste',                                requiresPhoto: false, difficulty: 1, mentions: [] },
  { id: 11, text: 'Quelqu\'un crie "c\'est MA chanson !"',                           requiresPhoto: false, difficulty: 1, mentions: [] },
  { id: 12, text: 'Quelqu\'un trébuche sur la piste de danse',                       requiresPhoto: false, difficulty: 1, mentions: [] },
  { id: 13, text: 'Camille offre de l\'argent à un inconnu',                         requiresPhoto: false, difficulty: 1, mentions: ['Camille'] },
  { id: 14, text: 'Le DJ rejoue un titre déjà passé',                                 requiresPhoto: false, difficulty: 1, mentions: [] },
  { id: 15, text: 'Quelqu\'un se trompe de tram / métro',                            requiresPhoto: false, difficulty: 1, mentions: [] },
  { id: 16, text: 'Axel ouvre une bouteille rien que pour lui',                       requiresPhoto: false, difficulty: 1, mentions: ['Axel'] },
  { id: 17, text: 'Une paire de lunettes originale repérée',                          requiresPhoto: true,  difficulty: 1, mentions: [] },
  { id: 18, text: 'Un couple s\'embrasse en plein set',                              requiresPhoto: false, difficulty: 1, mentions: [] },
  { id: 19, text: 'Quelqu\'un perd ses lunettes de soleil',                          requiresPhoto: false, difficulty: 1, mentions: [] },
  { id: 20, text: 'Romain sourit bêtement sans raison apparente',                    requiresPhoto: true,  difficulty: 1, mentions: ['Romain'] },
  { id: 21, text: 'Sophie supprime quelqu\'un de la conv',                           requiresPhoto: false, difficulty: 1, mentions: ['Sophie'] },
  { id: 22, text: 'Tom lance un "Rude Boy" sans prévenir',                            requiresPhoto: false, difficulty: 1, mentions: ['Tom'] },
  { id: 23, text: 'Quelqu\'un perd son badge / bracelet de festival',               requiresPhoto: false, difficulty: 1, mentions: [] },
  { id: 24, text: 'File d\'attente aux toilettes de + de 20 min',                   requiresPhoto: false, difficulty: 1, mentions: [] },
  { id: 25, text: 'Julien raconte la même anecdote deux fois dans la soirée',        requiresPhoto: false, difficulty: 1, mentions: ['Julien'] },
  { id: 26, text: 'Un inconnu demande à prendre une photo avec le groupe',            requiresPhoto: false, difficulty: 1, mentions: [] },

  // --- Moyen (diff 2) ---
  { id: 27, text: 'Inès s\'endort en after',                                         requiresPhoto: true,  difficulty: 2, mentions: ['Inès'] },
  { id: 28, text: 'Maxime lance un quiz YouTube à 4h du matin',                       requiresPhoto: false, difficulty: 2, mentions: ['Maxime'] },
  { id: 29, text: 'Antoine et Tom partent avant minuit',                               requiresPhoto: false, difficulty: 2, mentions: ['Antoine', 'Tom'] },
  { id: 30, text: 'Le before dure plus de 4h',                                         requiresPhoto: false, difficulty: 2, mentions: [] },
  { id: 31, text: 'Chloé croise quelqu\'un qu\'elle connaît',                        requiresPhoto: false, difficulty: 2, mentions: ['Chloé'] },
  { id: 32, text: 'Un inconnu offre à boire au groupe',                               requiresPhoto: false, difficulty: 2, mentions: [] },
  { id: 33, text: 'Jade fait le tour de toutes les scènes en une nuit',               requiresPhoto: false, difficulty: 2, mentions: ['Jade'] },
  { id: 34, text: 'Quelqu\'un perd sa veste',                                         requiresPhoto: false, difficulty: 2, mentions: [] },
  { id: 35, text: 'Manon envoie un message à l\'ex',                                 requiresPhoto: false, difficulty: 2, mentions: ['Manon'] },
  { id: 36, text: 'Baptiste fraie un chemin jusqu\'au devant de la scène',           requiresPhoto: false, difficulty: 2, mentions: ['Baptiste'] },
  { id: 37, text: 'Un groupe de 5 refait la chorégraphie d\'un artiste',             requiresPhoto: true,  difficulty: 2, mentions: [] },
  { id: 38, text: 'Lucie perd un objet personnel',                                    requiresPhoto: false, difficulty: 2, mentions: ['Lucie'] },
  { id: 39, text: 'Mathieu commande une pizza pour tout le monde à 2h du matin',     requiresPhoto: false, difficulty: 2, mentions: ['Mathieu'] },
  { id: 40, text: 'Sarah convainc tout le monde de changer de scène',                requiresPhoto: false, difficulty: 2, mentions: ['Sarah'] },
  { id: 41, text: 'Alice photographie tout le monde à la dérobée',                   requiresPhoto: true,  difficulty: 2, mentions: ['Alice'] },
  { id: 42, text: 'Quelqu\'un récupère un objet trouvé par terre',                  requiresPhoto: false, difficulty: 2, mentions: [] },
  { id: 43, text: 'Un inconnu se joint au groupe pour toute la nuit',                 requiresPhoto: false, difficulty: 2, mentions: [] },
  { id: 44, text: 'Deux membres du groupe se perdent de vue pendant + d\'1h',       requiresPhoto: false, difficulty: 2, mentions: [] },
  { id: 45, text: 'Quelqu\'un se trompe de lieu de rendez-vous',                    requiresPhoto: false, difficulty: 2, mentions: [] },

  // --- Difficile (diff 3) ---
  { id: 46, text: 'Quelqu\'un perd son téléphone',                                   requiresPhoto: false, difficulty: 3, mentions: [] },
  { id: 47, text: 'Il pleut pendant un set en plein air',                             requiresPhoto: false, difficulty: 3, mentions: [] },
  { id: 48, text: 'Le son est interrompu pour problème technique',                    requiresPhoto: false, difficulty: 3, mentions: [] },
  { id: 49, text: 'Selfie de groupe (min 15 personnes)',                               requiresPhoto: true,  difficulty: 3, mentions: [] },
  { id: 50, text: '50 nems mangés en before',                                          requiresPhoto: false, difficulty: 3, mentions: [] },
  { id: 51, text: 'Le groupe réussit à entrer en loge',                               requiresPhoto: true,  difficulty: 3, mentions: [] },
  { id: 52, text: 'Tout le groupe finit l\'after au même endroit',                   requiresPhoto: false, difficulty: 3, mentions: [] },
  { id: 53, text: 'Sophie organise le transport retour pour tout le monde',           requiresPhoto: false, difficulty: 3, mentions: ['Sophie'] },
  { id: 54, text: 'Admin ban quelqu\'un du jeu pour bonne raison',                  requiresPhoto: false, difficulty: 3, mentions: ['Admin'] },
];

// Règles du jeu
export const GAME_RULES = {
  penaltyPoints: -1,                      // Points retirés par pénalité
  maxPenalties: 3,                         // Exclusion après N pénalités
  firstSubmitBonus: 1,                     // Bonus 1er soumetteur : case normale
  firstSubmitBonusPhoto: 2,               // Bonus 1er soumetteur : case avec photo
  lookalikePoints: 3,                      // Points pour le défi sosie
  bingoBonus: 5,                           // Bonus unique par catégorie (ligne/colonne/diagonale)
  gridComposition: { 1: 8, 2: 7, 3: 1 },  // Nombre de cases par niveau de difficulté
};
