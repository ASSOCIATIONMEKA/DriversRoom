// estacup-s8-data.js — Résultats FIGÉS de la Saison 8 (2024-2025).
// Sources : visuels Instagram de chaque manche + fichier « ESTACUP S8.xlsx » (inscrits, écuries, poles des manches 1-2).
// Une course par manche ; à partir de la manche 3, elle est jouée en deux splits.
// Barème split 1 : 46, 42, 38, 34, 32, 30, 28, 26, 24, 22, 20, 18, 16, 14, 12, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1 (25e).
// Barème split 2 : 10, 9, 8, 7, 6, 5, 4, 3, 2, 1 (10e).
// Bonus : +1 meilleur tour, +2 pole position.
// Lignes : [NOM, Prénom, Écurie ("" = sans écurie), Pénalité (1/0), Meilleur tour (1/0), Pole (1/0)] — la position est l'ordre de la ligne.

export const S8_SCALE = {
  1: [46, 42, 38, 34, 32, 30, 28, 26, 24, 22, 20, 18, 16, 14, 12, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1],
  2: [10, 9, 8, 7, 6, 5, 4, 3, 2, 1]
};
export const S8_BONUS = { fastest: 1, pole: 2 };

export function s8Points(split, pos, fastest, pole) {
  const base = (S8_SCALE[split] || [])[pos - 1] || 0;
  return base + (fastest ? S8_BONUS.fastest : 0) + (pole ? S8_BONUS.pole : 0);
}

// Liste des engagés (ESTACUP S8.xlsx, onglet « LISTE ENGAGEES ») : [NOM, Prénom, Numéro, Écurie]
export const S8_ENTRIES = [
  ["ACKER", "Thomas", 97, "Scuderia Ingenius"],
  ["AIT EL HADJ", "Noam", 911, "Mercier Racing Team"],
  ["BALLU", "Matthieu", 64, "SRT2"],
  ["BECART", "Romain", 10, "Radiator Springs Racing"],
  ["BERGER", "Clément", 913, "EMOS 2"],
  ["BOZET", "Matteo", 44, ""],
  ["BRECE", "Hugo", 92, ""],
  ["BRESSO", "Gaël", 26, "Scuderia Ingenius"],
  ["BRISSON", "Maxence", 5, ""],
  ["CAPIETTO", "Macéo", 43, ""],
  ["CARROT", "Ewan", 642, ""],
  ["CARTEAU", "Brice", 404, "Mercier Racing Team"],
  ["CAVE", "Tom", 496, ""],
  ["CHARMASSON", "Arthur", 81, ""],
  ["COSNEAU", "Maxence", 720, "PPC Racing Team"],
  ["DAPSANSE", "Macéo", 2, "M-Tech Racing"],
  ["DEDIEU", "Adrien", 16, "SRT1"],
  ["DESCHAMPS", "Jules", 117, ""],
  ["DORARD", "Clovis", 27, ""],
  ["DUPONT", "Jerry", 36, ""],
  ["DUPUIS", "Quentin", 38, "EMOS 1"],
  ["DURAND", "Thomas", 7, "SRT2"],
  ["DURU", "Clément", 22, ""],
  ["ETIENNE", "Theo", 944, ""],
  ["FEUILLATRE", "Rémi", 777, "Les Turbo Blaireaux"],
  ["FRAGNET", "Théo", 13, "Scuderia Ingenius"],
  ["FREGEAI", "Matéo", 3, "Rothmans Menteur"],
  ["FRERY", "Lucas", 18, ""],
  ["FRIGNAC", "Adam", 9, "Rothmans Menteur"],
  ["GENTHIALON", "Philippe", 24, ""],
  ["GENTILHOMME", "Hugo", 51, "SRT2"],
  ["GONCALVES", "Flavio", 91, "EMOS 2"],
  ["GOUMAS", "Romain", 8, "M-Tech Racing"],
  ["GUILBAUD", "Ilan", 32, "SRT1"],
  ["HEBERT", "Gaetan", 21, "Les Turbo Blaireaux"],
  ["HEDOUIN", "Nathan", 1, "Les Turbo Blaireaux"],
  ["HELIN", "Quentin", 83, "RFRO"],
  ["HENSTOCK", "Ornan", 71, ""],
  ["PERRIER", "Antoine", 119, "M-Tech Academy"],
  ["GUILBERT", "Valentin", 80, ""],
  ["NOYGUES", "Gaetan", 77, ""],
  ["CHAMPARE", "Lieben", 92, ""],
  ["JIRASEK CASTILLO", "Joaquim", 753, ""],
  ["RETHORE", "Antoine", 66, ""],
  ["HERNANDEZ", "Marlon", 33, ""],
  ["ETTABAA", "Darris", 823, "GER Force Racing"],
  ["BESNARD", "Alan", 53, "Potatoz Racing"],
  ["HERVELEU", "Alexandre", 88, "PPC Racing Team"],
  ["JEAN", "Isaac", 19, ""],
  ["LAGRUE", "Maxence", 28, "Potatoz Racing"],
  ["LAMBERT", "Victor", 12, ""],
  ["LAMMERS", "Sven Olav", 14, "Rothmans Menteur"],
  ["LUPOLI", "Luca", 46, "MAFIA Racing Team"],
  ["MATHIS", "Emilien", 4, "Chirac Racing Team"],
  ["MAUFROY", "Alexandre", 799, ""],
  ["MERCIER", "Loïc", 94, "Mercier Racing Team"],
  ["MESSAOUI", "Benjamin", 17, "RFRO"],
  ["MOREAU", "Nicolas", 23, "M-Tech Racing"],
  ["MORVAN", "Aloys", 12, "Chirac Racing Team"],
  ["MUIA", "Giuseppe", 69, "Chirac Racing Team"],
  ["MUSQUER", "Thomas", 291, "Radiator Springs Racing"],
  ["OLIN", "Florian", 42, "MAFIA Racing Team"],
  ["PEYTRAL YAGUE", "Pierre", 45, ""],
  ["PRENAT", "Arthur", 41, ""],
  ["REY", "Tanguy", 197, ""],
  ["ROCHE", "Augustin", 6, "Potatoz Racing"],
  ["ROUSSEAU", "Raphael", 37, ""],
  ["SOLAU", "Maxime", 963, "EMOS 2"],
  ["STIEVENART", "Louis-Guillaume", 352, "PPC Racing Team"],
  ["TALIN", "Alexis", 15, "EMOS 1"],
  ["TOMCZYK", "Marin", 96, "Potatoz Racing"],
  ["VASSEUR", "Antoine", 11, ""],
  ["VILLECHALANE", "Mathieu", 63, "Radiator Springs Racing"],
  ["WLODARCZYK", "Jean", 78, "EMOS 1"]
];

export const S8 = {
  rounds: [
    {
      num: 1, circuit: "Imola", country: "Italie", date: "08/10/2024",
      races: [{
        split: 1,
        rows: [
          ["MAUFROY", "Alexandre", "", 0, 0, 0],
          ["BECART", "Romain", "Radiator Springs Racing", 0, 0, 1],
          ["VILLECHALANE", "Mathieu", "Radiator Springs Racing", 0, 0, 0],
          ["CARTEAU", "Brice", "Mercier Racing Team", 0, 0, 0],
          ["DEDIEU", "Adrien", "SRT1", 0, 0, 0],
          ["JEAN", "Isaac", "", 1, 0, 0],
          ["MOREAU", "Nicolas", "M-Tech Racing", 0, 0, 0],
          ["STIEVENART", "Louis-Guillaume", "PPC Racing Team", 1, 0, 0],
          ["DESCHAMPS", "Jules", "", 0, 0, 0],
          ["MESSAOUI", "Benjamin", "RFRO", 0, 0, 0],
          ["AIT EL HADJ", "Noam", "Mercier Racing Team", 0, 0, 0],
          ["DURAND", "Thomas", "SRT2", 0, 0, 0],
          ["MERCIER", "Loïc", "Mercier Racing Team", 0, 0, 0],
          ["GUILBAUD", "Ilan", "SRT1", 0, 0, 0],
          ["DAPSANSE", "Macéo", "M-Tech Racing", 1, 0, 0],
          ["WLODARCZYK", "Jean", "EMOS 1", 0, 0, 0],
          ["MUSQUER", "Thomas", "Radiator Springs Racing", 1, 0, 0],
          ["VASSEUR", "Antoine", "", 0, 0, 0],
          ["BALLU", "Matthieu", "SRT2", 1, 0, 0],
          ["HEBERT", "Gaetan", "Les Turbo Blaireaux", 0, 1, 0],
          ["FEUILLATRE", "Rémi", "Les Turbo Blaireaux", 0, 0, 0],
          ["GONCALVES", "Flavio", "EMOS 2", 0, 0, 0],
          ["GENTHIALON", "Philippe", "GER Force Racing", 0, 0, 0],
          ["HEDOUIN", "Nathan", "Les Turbo Blaireaux", 1, 0, 0],
          ["TALIN", "Alexis", "EMOS 1", 0, 0, 0],
          ["DUPUIS", "Quentin", "EMOS 1", 0, 0, 0],
          ["HERVELEU", "Alexandre", "PPC Racing Team", 0, 0, 0],
          ["GOUMAS", "Romain", "M-Tech Racing", 0, 0, 0],
          ["PEYTRAL YAGUE", "Pierre", "", 0, 0, 0],
          ["ACKER", "Thomas", "Scuderia Ingenius", 0, 0, 0],
          ["GENTILHOMME", "Hugo", "SRT2", 0, 0, 0]
        ]
      }]
    },
    {
      num: 2, circuit: "Sebring", country: "États-Unis", date: "22/10/2024",
      races: [{
        split: 1,
        rows: [
          ["HEBERT", "Gaetan", "Les Turbo Blaireaux", 0, 0, 1],
          ["BECART", "Romain", "Radiator Springs Racing", 0, 1, 0],
          ["MAUFROY", "Alexandre", "", 0, 0, 0],
          ["VILLECHALANE", "Mathieu", "Radiator Springs Racing", 1, 0, 0],
          ["MOREAU", "Nicolas", "M-Tech Racing", 0, 0, 0],
          ["DAPSANSE", "Macéo", "M-Tech Racing", 0, 0, 0],
          ["GONCALVES", "Flavio", "EMOS 2", 0, 0, 0],
          ["DESCHAMPS", "Jules", "", 0, 0, 0],
          ["DEDIEU", "Adrien", "SRT1", 0, 0, 0],
          ["TOMCZYK", "Marin", "Potatoz Racing", 0, 0, 0],
          ["FRIGNAC", "Adam", "Rothmans Menteur", 0, 0, 0],
          ["LAMBERT", "Victor", "", 0, 0, 0],
          ["HERVELEU", "Alexandre", "PPC Racing Team", 1, 0, 0],
          ["GUILBAUD", "Ilan", "SRT1", 1, 0, 0],
          ["MERCIER", "Loïc", "Mercier Racing Team", 0, 0, 0],
          ["GENTILHOMME", "Hugo", "SRT2", 0, 0, 0],
          ["AIT EL HADJ", "Noam", "Mercier Racing Team", 0, 0, 0],
          ["PRENAT", "Arthur", "", 0, 0, 0],
          ["BRECE", "Hugo", "Radiator Springs Racing", 0, 0, 0],
          ["FEUILLATRE", "Rémi", "Les Turbo Blaireaux", 1, 0, 0],
          ["LAGRUE", "Maxence", "Potatoz Racing", 0, 0, 0],
          ["BALLU", "Matthieu", "SRT2", 0, 0, 0],
          ["ACKER", "Thomas", "Scuderia Ingenius", 1, 0, 0],
          ["GENTHIALON", "Philippe", "GER Force Racing", 0, 0, 0],
          ["CARROT", "Ewan", "", 1, 0, 0],
          ["DURAND", "Thomas", "SRT2", 1, 0, 0],
          ["DUPUIS", "Quentin", "EMOS 1", 1, 0, 0],
          ["BERGER", "Clément", "EMOS 2", 1, 0, 0],
          ["GOUMAS", "Romain", "M-Tech Racing", 0, 0, 0],
          ["FRAGNET", "Théo", "Scuderia Ingenius", 0, 0, 0],
          ["BRESSO", "Gaël", "Scuderia Ingenius", 0, 0, 0]
        ]
      }]
    },
    {
      num: 3, circuit: "Spielberg", country: "Autriche", date: "05/11/2024",
      races: [
        {
          split: 1,
          rows: [
            ["HEDOUIN", "Nathan", "Les Turbo Blaireaux", 0, 1, 1],
            ["VILLECHALANE", "Mathieu", "Radiator Springs Racing", 0, 0, 0],
            ["MAUFROY", "Alexandre", "", 0, 0, 0],
            ["GUILBAUD", "Ilan", "SRT1", 0, 0, 0],
            ["HEBERT", "Gaetan", "Les Turbo Blaireaux", 1, 0, 0],
            ["COSNEAU", "Maxence", "PPC Racing Team", 0, 0, 0],
            ["DAPSANSE", "Macéo", "M-Tech Racing", 0, 0, 0],
            ["DEDIEU", "Adrien", "SRT1", 0, 0, 0],
            ["FEUILLATRE", "Rémi", "Les Turbo Blaireaux", 1, 0, 0],
            ["REY", "Tanguy", "GER Force Racing", 0, 0, 0],
            ["DESCHAMPS", "Jules", "", 0, 0, 0],
            ["GONCALVES", "Flavio", "EMOS 2", 1, 0, 0],
            ["LAMMERS", "Sven Olav", "Rothmans Menteur", 1, 0, 0],
            ["MOREAU", "Nicolas", "M-Tech Racing", 1, 0, 0],
            ["GENTHIALON", "Philippe", "GER Force Racing", 0, 0, 0],
            ["FREGEAI", "Matéo", "Rothmans Menteur", 0, 0, 0],
            ["FRIGNAC", "Adam", "Rothmans Menteur", 0, 0, 0],
            ["GENTILHOMME", "Hugo", "SRT2", 0, 0, 0],
            ["MESSAOUI", "Benjamin", "RFRO", 1, 0, 0],
            ["CARTEAU", "Brice", "Mercier Racing Team", 1, 0, 0],
            ["LAMBERT", "Victor", "", 0, 0, 0],
            ["DUPUIS", "Quentin", "EMOS 1", 1, 0, 0],
            ["SOLAU", "Maxime", "EMOS 2", 0, 0, 0],
            ["DURAND", "Thomas", "SRT2", 0, 0, 0],
            ["MERCIER", "Loïc", "Mercier Racing Team", 0, 0, 0]
          ]
        },
        {
          split: 2,
          rows: [
            ["HERVELEU", "Alexandre", "PPC Racing Team", 0, 1, 1],
            ["GOUMAS", "Romain", "M-Tech Racing", 0, 0, 0],
            ["WLODARCZYK", "Jean", "EMOS 1", 0, 0, 0],
            ["BALLU", "Matthieu", "SRT2", 0, 0, 0],
            ["STIEVENART", "Louis-Guillaume", "PPC Racing Team", 1, 0, 0],
            ["CARROT", "Ewan", "", 0, 0, 0],
            ["ACKER", "Thomas", "Scuderia Ingenius", 0, 0, 0],
            ["GUILBERT", "Valentin", "", 0, 0, 0],
            ["BRESSO", "Gaël", "Scuderia Ingenius", 0, 0, 0],
            ["ETTABAA", "Darris", "GER Force Racing", 0, 0, 0],
            ["HELIN", "Quentin", "RFRO", 0, 0, 0],
            ["BERGER", "Clément", "EMOS 2", 0, 0, 0],
            ["DURU", "Clément", "", 0, 0, 0],
            ["HENSTOCK", "Ornan", "", 0, 0, 0],
            ["TALIN", "Alexis", "EMOS 1", 0, 0, 0]
          ]
        }
      ]
    },
    {
      num: 4, circuit: "Magny-Cours", country: "France", date: "26/11/2024",
      races: [
        {
          split: 1,
          rows: [
            ["MAUFROY", "Alexandre", "", 0, 0, 1],
            ["GUILBAUD", "Ilan", "SRT1", 0, 0, 0],
            ["HEBERT", "Gaetan", "Les Turbo Blaireaux", 0, 1, 0],
            ["DAPSANSE", "Macéo", "M-Tech Racing", 1, 0, 0],
            ["NOYGUES", "Gaetan", "", 0, 0, 0],
            ["HEDOUIN", "Nathan", "Les Turbo Blaireaux", 0, 0, 0],
            ["MOREAU", "Nicolas", "M-Tech Racing", 0, 0, 0],
            ["LAMBERT", "Victor", "", 0, 0, 0],
            ["DESCHAMPS", "Jules", "", 0, 0, 0],
            ["DUPUIS", "Quentin", "EMOS 1", 0, 0, 0],
            ["HERVELEU", "Alexandre", "PPC Racing Team", 0, 0, 0],
            ["DEDIEU", "Adrien", "SRT1", 0, 0, 0],
            ["FREGEAI", "Matéo", "Rothmans Menteur", 0, 0, 0],
            ["CARTEAU", "Brice", "Mercier Racing Team", 1, 0, 0],
            ["COSNEAU", "Maxence", "PPC Racing Team", 0, 0, 0],
            ["GOUMAS", "Romain", "M-Tech Racing", 0, 0, 0],
            ["GENTILHOMME", "Hugo", "SRT2", 0, 0, 0],
            ["WLODARCZYK", "Jean", "EMOS 1", 0, 0, 0],
            ["PRENAT", "Arthur", "", 0, 0, 0],
            ["DURAND", "Thomas", "SRT2", 0, 0, 0],
            ["BALLU", "Matthieu", "SRT2", 1, 0, 0],
            ["DORARD", "Clovis", "", 0, 0, 0],
            ["FEUILLATRE", "Rémi", "Les Turbo Blaireaux", 0, 0, 0],
            ["GONCALVES", "Flavio", "EMOS 2", 0, 0, 0]
          ]
        },
        {
          split: 2,
          rows: [
            ["LAMMERS", "Sven Olav", "Rothmans Menteur", 0, 1, 1],
            ["FRIGNAC", "Adam", "Rothmans Menteur", 0, 0, 0],
            ["CARROT", "Ewan", "", 0, 0, 0],
            ["SOLAU", "Maxime", "EMOS 2", 0, 0, 0],
            ["MERCIER", "Loïc", "Mercier Racing Team", 0, 0, 0],
            ["BERGER", "Clément", "EMOS 2", 0, 0, 0],
            ["AIT EL HADJ", "Noam", "Mercier Racing Team", 0, 0, 0],
            ["HENSTOCK", "Ornan", "", 0, 0, 0],
            ["TALIN", "Alexis", "EMOS 1", 0, 0, 0],
            ["FRAGNET", "Théo", "Scuderia Ingenius", 0, 0, 0],
            ["VASSEUR", "Antoine", "", 0, 0, 0],
            ["BRESSO", "Gaël", "Scuderia Ingenius", 0, 0, 0],
            ["ACKER", "Thomas", "Scuderia Ingenius", 0, 0, 0]
          ]
        }
      ]
    },
    {
      num: 5, circuit: "Nürburgring", country: "Allemagne", date: "04/02/2025",
      races: [{
        split: 1,
        rows: [
          ["VILLECHALANE", "Mathieu", "Radiator Springs Racing", 0, 1, 1],
          ["HEBERT", "Gaetan", "Les Turbo Blaireaux", 0, 0, 0],
          ["TOMCZYK", "Marin", "TM SimRacing", 0, 0, 0],
          ["MOREAU", "Nicolas", "M-Tech Racing", 0, 0, 0],
          ["BECART", "Romain", "Radiator Springs Racing", 0, 0, 0],
          ["GUILBAUD", "Ilan", "SRT1", 0, 0, 0],
          ["GENTILHOMME", "Hugo", "SRT2", 0, 0, 0],
          ["MAUFROY", "Alexandre", "TM SimRacing", 0, 0, 0],
          ["DURAND", "Thomas", "SRT2", 1, 0, 0],
          ["DUPUIS", "Quentin", "EMOS 1", 0, 0, 0],
          ["GUILBERT", "Valentin", "", 0, 0, 0],
          ["BALLU", "Matthieu", "SRT2", 0, 0, 0],
          ["WLODARCZYK", "Jean", "EMOS 1", 0, 0, 0],
          ["DEDIEU", "Adrien", "SRT1", 0, 0, 0],
          ["BERGER", "Clément", "EMOS 2", 0, 0, 0],
          ["SOLAU", "Maxime", "EMOS 2", 1, 0, 0],
          ["GENTHIALON", "Philippe", "GER Force Racing", 0, 0, 0],
          ["PEYTRAL YAGUE", "Pierre", "", 0, 0, 0],
          ["CHAMPARE", "Lieben", "", 0, 0, 0],
          ["PRENAT", "Arthur", "", 0, 0, 0],
          ["HERNANDEZ", "Marlon", "", 1, 0, 0],
          ["JIRASEK CASTILLO", "Joaquim", "", 0, 0, 0],
          ["TALIN", "Alexis", "EMOS 1", 1, 0, 0],
          ["DAPSANSE", "Macéo", "M-Tech Racing", 1, 0, 0],
          ["PERRIER", "Antoine", "M-Tech Academy", 0, 0, 0],
          ["GOUMAS", "Romain", "M-Tech Academy", 1, 0, 0],
          ["BESNARD", "Alan", "Potatoz Racing", 0, 0, 0],
          ["HEDOUIN", "Nathan", "Les Turbo Blaireaux", 0, 0, 0]
        ]
      }]
    },
    {
      num: 6, circuit: "Hungaroring", country: "Hongrie", date: "04/03/2025",
      races: [{
        split: 1,
        rows: [
          ["GUILBAUD", "Ilan", "SRT1", 0, 0, 0],
          ["MOREAU", "Nicolas", "M-Tech Racing", 1, 0, 1],
          ["DEDIEU", "Adrien", "SRT1", 1, 0, 0],
          ["BECART", "Romain", "Radiator Springs Racing", 1, 0, 0],
          ["MAUFROY", "Alexandre", "TM SimRacing", 0, 0, 0],
          ["DAPSANSE", "Macéo", "M-Tech Racing", 1, 1, 0],
          ["HENSTOCK", "Ornan", "", 1, 0, 0],
          ["GENTILHOMME", "Hugo", "SRT2", 1, 0, 0],
          ["BALLU", "Matthieu", "SRT2", 0, 0, 0],
          ["DURAND", "Thomas", "SRT2", 1, 0, 0],
          ["FRIGNAC", "Adam", "Rothmans Menteur", 1, 0, 0],
          ["PERRIER", "Antoine", "M-Tech Academy", 1, 0, 0],
          ["PEYTRAL YAGUE", "Pierre", "", 1, 0, 0],
          ["GOUMAS", "Romain", "M-Tech Academy", 1, 0, 0],
          ["CHAMPARE", "Lieben", "", 1, 0, 0],
          ["GONCALVES", "Flavio", "EMOS 2", 1, 0, 0],
          ["RETHORE", "Antoine", "", 1, 0, 0],
          ["BERGER", "Clément", "EMOS 2", 1, 0, 0],
          ["JIRASEK CASTILLO", "Joaquim", "", 1, 0, 0],
          ["HEDOUIN", "Nathan", "Les Turbo Blaireaux", 1, 0, 0]
        ]
      }]
    },
    {
      num: 7, circuit: "Hockenheim", country: "Allemagne", date: "08/04/2025",
      races: [{
        split: 1,
        rows: [
          ["MAUFROY", "Alexandre", "TM SimRacing", 0, 1, 1],
          ["HEBERT", "Gaetan", "Les Turbo Blaireaux", 0, 0, 0],
          ["BECART", "Romain", "Radiator Springs Racing", 0, 0, 0],
          ["GUILBAUD", "Ilan", "SRT1", 0, 0, 0],
          ["HEDOUIN", "Nathan", "Les Turbo Blaireaux", 0, 0, 0],
          ["MOREAU", "Nicolas", "M-Tech Racing", 0, 0, 0],
          ["DEDIEU", "Adrien", "SRT1", 0, 0, 0],
          ["GENTILHOMME", "Hugo", "SRT2", 0, 0, 0],
          ["BALLU", "Matthieu", "SRT2", 0, 0, 0],
          ["PEYTRAL YAGUE", "Pierre", "", 0, 0, 0],
          ["DURAND", "Thomas", "SRT2", 0, 0, 0],
          ["GOUMAS", "Romain", "M-Tech Academy", 0, 0, 0],
          ["PERRIER", "Antoine", "M-Tech Academy", 0, 0, 0],
          ["JIRASEK CASTILLO", "Joaquim", "", 0, 0, 0],
          ["CHAMPARE", "Lieben", "", 0, 0, 0]
        ]
      }]
    },
    {
      num: 8, circuit: "Istanbul Park", country: "Turquie", date: "13/05/2025",
      races: [{
        split: 1,
        rows: [
          ["HEDOUIN", "Nathan", "Les Turbo Blaireaux", 0, 1, 1],
          ["HEBERT", "Gaetan", "Les Turbo Blaireaux", 0, 0, 0],
          ["MAUFROY", "Alexandre", "TM SimRacing", 0, 0, 0],
          ["GUILBAUD", "Ilan", "SRT1", 0, 0, 0],
          ["BALLU", "Matthieu", "SRT2", 0, 0, 0],
          ["MOREAU", "Nicolas", "M-Tech Racing", 0, 0, 0],
          ["GUILBERT", "Valentin", "", 0, 0, 0],
          ["DURAND", "Thomas", "SRT2", 0, 0, 0],
          ["PEYTRAL YAGUE", "Pierre", "", 0, 0, 0],
          ["BERGER", "Clément", "EMOS 2", 1, 0, 0],
          ["RETHORE", "Antoine", "", 1, 0, 0],
          ["PERRIER", "Antoine", "M-Tech Academy", 1, 0, 0],
          ["GOUMAS", "Romain", "M-Tech Academy", 1, 0, 0]
        ]
      }]
    }
  ]
};

// Lien avec les comptes du site : "NOM|Prénom" -> identifiant du compte (users/{uid}).
// Rapprochés par nom avec les pilotes des saisons 9 et 10 déjà enregistrés. Les pilotes absents n'ont pas (encore) de compte connu.
export const S8_UIDS = {
  "MAUFROY|Alexandre": "ivJHGsgE1cgaky3G6xZz8jHn9IU2",
  "BECART|Romain": "R4wJHLoBExOj9ct3nF1Wx4KHiz62",
  "VILLECHALANE|Mathieu": "pv9FydaFNhdGvm4GJnV39ur5i063",
  "DEDIEU|Adrien": "qYQcdEQQUHV0ZUJxOpRYr0aE7tK2",
  "MOREAU|Nicolas": "O7ic6PWOXhYeR6KQfkcSaWoHYbn2",
  "STIEVENART|Louis-Guillaume": "GcNcIZIz9nP0ic5LmOrPCYcFHYA2",
  "MESSAOUI|Benjamin": "A8yExY7HYgh27He5evQssDY8kSb2",
  "DURAND|Thomas": "WyDfr1U4jGcfxSffjqGEvEweNhv1",
  "GUILBAUD|Ilan": "LUeTEMz6wHhgQebVHokawdlPjIx2",
  "WLODARCZYK|Jean": "U1v73wAipvVVCqzLcTexC8DmfLE2",
  "BALLU|Matthieu": "Cf3UlBpmyJN06sgUC87pLSroUji1",
  "FEUILLATRE|Rémi": "6XD0uNDedYgMHiP8IrhxGlUOK1o1",
  "HEDOUIN|Nathan": "QqVSFexFqAcfKWERNp5IlChAF9A3",
  "GOUMAS|Romain": "044xnNBleCWIGwhri4l4MjeG3om2",
  "PEYTRAL YAGUE|Pierre": "x30ps3HyX4WHAUyDVip9jmjt1S43",
  "TOMCZYK|Marin": "GTfgdtYOkRT1t9YRYQeMoUSaej82",
  "LAMBERT|Victor": "Zb9fpuJULndYTIQVp6lRFabbnPJ3",
  "BERGER|Clément": "xJN2rPMSbZPubHvPHPpR35wc7lc2",
  "GUILBERT|Valentin": "bkB1VKAqouYHMNMjAZ9P9sieuVJ3",
  "HENSTOCK|Ornan": "RmF6Ajf4APWDnOnxUZaK7I5w3DX2",
  "JIRASEK CASTILLO|Joaquim": "elmmVHKQICSEkMZGebvqhZc2n4P2",
  "PERRIER|Antoine": "TJm6s7JiBXTJIOAnNyE1GJQ81c92"
};
// Classement officiel pilotes (visuel de fin de saison) : [clé "NOM|Prénom", points, victoires officielles]
// Règle : somme des manches moins les 2 plus mauvaises (une absence compte 0).
// RETHORE : 9 sur le visuel officiel (Round 8 oublié), rétabli à 29 à la demande de l'organisation.
export const S8_STANDINGS = [
  ["MAUFROY|Alexandre", 257, 3], ["HEBERT|Gaetan", 245, 1], ["GUILBAUD|Ilan", 220, 1],
  ["MOREAU|Nicolas", 198, 0], ["BECART|Romain", 191, 1], ["HEDOUIN|Nathan", 168, 2],
  ["DEDIEU|Adrien", 166, 0], ["VILLECHALANE|Mathieu", 163, 1], ["DAPSANSE|Macéo", 137, 0],
  ["DURAND|Thomas", 116, 0], ["BALLU|Matthieu", 112, 0], ["GENTILHOMME|Hugo", 107, 0],
  ["DESCHAMPS|Jules", 94, 0], ["PEYTRAL YAGUE|Pierre", 70, 0], ["GOUMAS|Romain", 67, 0],
  ["TOMCZYK|Marin", 60, 0], ["GONCALVES|Flavio", 60, 0], ["FRIGNAC|Adam", 58, 0],
  ["PERRIER|Antoine", 53, 0], ["CARTEAU|Brice", 51, 0], ["GUILBERT|Valentin", 51, 0],
  ["HERVELEU|Alexandre", 49, 0], ["LAMBERT|Victor", 44, 0], ["DUPUIS|Quentin", 43, 0],
  ["COSNEAU|Maxence", 42, 0], ["WLODARCZYK|Jean", 42, 0], ["BERGER|Clément", 40, 0],
  ["FEUILLATRE|Rémi", 38, 0], ["MERCIER|Loïc", 35, 0], ["AIT EL HADJ|Noam", 33, 0],
  ["NOYGUES|Gaetan", 32, 0], ["STIEVENART|Louis-Guillaume", 32, 0], ["CHAMPARE|Lieben", 31, 0],
  ["HENSTOCK|Ornan", 31, 0], ["JEAN|Isaac", 30, 0], ["MESSAOUI|Benjamin", 29, 0],
  ["LAMMERS|Sven Olav", 29, 0], ["RETHORE|Antoine", 29, 0], ["FREGEAI|Matéo", 26, 0], ["JIRASEK CASTILLO|Joaquim", 26, 0],
  ["GENTHIALON|Philippe", 26, 0], ["REY|Tanguy", 22, 0], ["PRENAT|Arthur", 21, 0],
  ["SOLAU|Maxime", 20, 0], ["CARROT|Ewan", 11, 0], ["MUSQUER|Thomas", 9, 0],
  ["VASSEUR|Antoine", 8, 0], ["BRECE|Hugo", 7, 0],
  ["ACKER|Thomas", 7, 0], ["TALIN|Alexis", 6, 0], ["LAGRUE|Maxence", 5, 0],
  ["HERNANDEZ|Marlon", 5, 0], ["DORARD|Clovis", 4, 0], ["BRESSO|Gaël", 2, 0],
  ["FRAGNET|Théo", 1, 0], ["ETTABAA|Darris", 1, 0], ["BESNARD|Alan", 0, 0],
  ["HELIN|Quentin", 0, 0], ["DURU|Clément", 0, 0]
];

// Classement officiel écuries : [écurie, points, victoires officielles, pilotes (composition de fin de saison)]
// Règle : à chaque course, les 2 meilleurs pilotes de l'écurie marquent.
export const S8_TEAM_STANDINGS = [
  ["Les Turbo Blaireaux", 429, 3, ["HEBERT|Gaetan", "HEDOUIN|Nathan", "FEUILLATRE|Rémi"]],
  ["SRT1", 428, 1, ["GUILBAUD|Ilan", "DEDIEU|Adrien"]],
  ["M-Tech Racing", 377, 0, ["MOREAU|Nicolas", "DAPSANSE|Macéo"]],
  ["TM SimRacing", 375, 3, ["MAUFROY|Alexandre", "TOMCZYK|Marin"]],
  ["Radiator Springs Racing", 354, 2, ["BECART|Romain", "VILLECHALANE|Mathieu", "MUSQUER|Thomas"]],
  ["SRT2", 279, 0, ["DURAND|Thomas", "GENTILHOMME|Hugo", "BALLU|Matthieu"]],
  ["EMOS 2", 120, 0, ["BERGER|Clément", "GONCALVES|Flavio", "SOLAU|Maxime"]],
  ["M-Tech Academy", 120, 0, ["GOUMAS|Romain", "PERRIER|Antoine"]],
  ["PPC Racing Team", 117, 0, ["STIEVENART|Louis-Guillaume", "HERVELEU|Alexandre", "COSNEAU|Maxence"]],
  ["Mercier Racing Team", 99, 0, ["MERCIER|Loïc", "CARTEAU|Brice", "AIT EL HADJ|Noam"]],
  ["Rothmans Menteur", 95, 0, ["FRIGNAC|Adam", "FREGEAI|Matéo", "LAMMERS|Sven Olav"]],
  ["EMOS 1", 85, 0, ["WLODARCZYK|Jean", "DUPUIS|Quentin", "TALIN|Alexis"]],
  ["GER Force Racing", 48, 0, ["ETTABAA|Darris", "GENTHIALON|Philippe", "REY|Tanguy"]],
  ["RFRO", 29, 0, ["MESSAOUI|Benjamin", "HELIN|Quentin"]],
  ["Scuderia Ingenius", 10, 0, ["ACKER|Thomas", "BRESSO|Gaël", "FRAGNET|Théo"]],
  ["Potatoz Racing", 5, 0, ["LAGRUE|Maxence", "BESNARD|Alan"]],
  ["Chirac Racing Team", 0, 0, []],
  ["MAFIA Racing Team", 0, 0, []]
];