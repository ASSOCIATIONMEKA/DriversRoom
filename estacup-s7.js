// estacup-s7.js — Archives Saison 7 (Formula 4 Brasil) : données figées + affichage de la page.
// Données : classements officiels de fin de saison (pilotes, écuries, points par manche).
// Résultats course par course : S7_ROUNDS (relevés des fichiers de résultats du serveur, contrôlés avec les points officiels).
// Ce fichier est aussi importé par profile.js (S7_UIDS, S7_PILOTS) : l'affichage ne démarre que sur estacup-s7.html.

/* ======================== DONNÉES ======================== */

// Barème par course (Points Reference officiel) : 1er → 15e, 0 ensuite.
export const S7_SCALE = [30, 27, 24, 20, 18, 16, 14, 12, 10, 8, 6, 4, 3, 2, 1];

// Manches : 2 courses par manche (Course 2 = points × 1,5). Bonus : +2 pts au meilleur tour des qualifications (pole), 0 pt pour le meilleur tour en course.
// rows : [clé "NOM|Prénom", temps total, tours, meilleur tour, pénalité en temps (s)] dans l'ordre d'arrivée. pole : clé du pilote auteur de la pole.
export const S7_ROUNDS = [
  { num: 1, circuit: "Misano", date: "10/10/2023", pole: "HEDOUIN|Nathan", races: [
    { label: "Course 1", mult: 1, rows: [["HEDOUIN|Nathan","21:05.651",13,"01:36.257",0],["LAMMERS|Sven Olav","21:18.204",13,"01:37.201",0],["DELICOURT|Pol","21:21.973",13,"01:37.511",0],["MAUFROY|Alexandre","21:27.792",13,"01:37.564",0],["FREGEAI|Matéo","21:29.977",13,"01:37.533",0],["FRIGNAC|Adam","21:33.923",13,"01:38.106",0],["TABY|Bruno","21:36.591",13,"01:36.791",0],["MOREAU|Nicolas","21:42.466",13,"01:38.367",0],["ACKER|Thomas","21:50.441",13,"01:37.828",0],["GUILBAUD|Ilan","22:03.676",13,"01:38.929",0],["DARGELOS|Teva","22:06.673",13,"01:38.272",0],["BOST|Matthew","22:07.256",13,"01:38.000",0],["FRAGNET|Théo","22:11.472",13,"01:39.540",0],["VOLPATTI|Ange","22:14.899",13,"01:39.074",0],["VASSEUR|Antoine","22:20.471",13,"01:40.949",0],["BRESSO|Gaël","22:20.952",13,"01:38.918",0],["DEUIL|Lucas","22:22.709",13,"01:39.135",0],["GENTHIALON|Philippe","22:27.290",13,"01:38.704",0],["BORAS DELATTRE|Guillaume","22:27.568",13,"01:39.579",0],["BONNAVION|Benoit","22:31.052",13,"01:37.543",0],["CHANSON|Maxime","21:07.554",12,"01:38.927",0],["DESCHAMPS|Jules","21:08.800",12,"01:37.881",0],["GUIVARCH|Nicolas","21:17.426",12,"01:40.890",0],["GIRARD|Esteban","22:38.864",12,"01:43.515",0]] },
    { label: "Course 2", mult: 1.5, rows: [["HEDOUIN|Nathan","21:01.870",13,"01:36.064",0],["LAMMERS|Sven Olav","21:14.551",13,"01:36.799",0],["MAUFROY|Alexandre","21:17.574",13,"01:37.251",0],["DELICOURT|Pol","21:20.832",13,"01:37.405",0],["FREGEAI|Matéo","21:25.358",13,"01:37.788",0],["FRIGNAC|Adam","21:25.482",13,"01:37.765",0],["TABY|Bruno","21:26.860",13,"01:36.903",5],["ACKER|Thomas","21:36.401",13,"01:37.565",0],["DESCHAMPS|Jules","21:54.168",13,"01:36.977",0],["GUILBAUD|Ilan","21:55.261",13,"01:38.365",10],["MOREAU|Nicolas","21:59.998",13,"01:37.774",0],["FRAGNET|Théo","22:03.746",13,"01:39.690",5],["DARGELOS|Teva","22:05.996",13,"01:38.152",10],["BOST|Matthew","22:17.643",13,"01:37.589",10],["GENTHIALON|Philippe","22:17.870",13,"01:38.977",0],["GUIVARCH|Nicolas","22:26.701",13,"01:40.601",5],["BORAS DELATTRE|Guillaume","22:30.773",13,"01:39.357",5],["DEUIL|Lucas","22:48.683",13,"01:39.343",5],["GIRARD|Esteban","21:44.824",12,"01:41.740",0],["CHANSON|Maxime","17:27.578",10,"01:39.167",0],["VASSEUR|Antoine","07:24.394",4,"01:41.385",0],["BONNAVION|Benoit","01:51.924",1,"01:51.854",0]] }
  ] },
  { num: 2, circuit: "Barcelone", date: "24/10/2023", pole: "HEDOUIN|Nathan", races: [
    { label: "Course 1", mult: 1, rows: [["HEDOUIN|Nathan","20:35.581",12,"01:42.012",0],["TABY|Bruno","20:43.182",12,"01:42.715",0],["MONVAILLIER|Alexis","20:45.323",12,"01:42.878",0],["DELICOURT|Pol","20:50.828",12,"01:43.445",0],["FREGEAI|Matéo","20:54.292",12,"01:43.259",0],["MOREAU|Nicolas","20:57.251",12,"01:43.333",0],["DESCHAMPS|Jules","21:00.024",12,"01:43.125",0],["LAMMERS|Sven Olav","21:08.591",12,"01:42.569",0],["MAUFROY|Alexandre","21:10.722",12,"01:42.883",10],["BONGIOVANNI|Tanguy","21:14.787",12,"01:43.598",0],["BRESSO|Gaël","21:19.953",12,"01:44.024",0],["FRAGNET|Théo","21:26.298",12,"01:45.638",0],["BOST|Matthew","21:26.443",12,"01:43.975",0],["ACKER|Thomas","21:29.169",12,"01:43.099",0],["DEUIL|Lucas","21:30.642",12,"01:44.789",0],["BORAS DELATTRE|Guillaume","21:33.765",12,"01:44.742",0],["BONNAVION|Benoit","21:40.296",12,"01:43.931",0],["BESLAY|Lino","21:50.416",12,"01:44.794",0],["CHANSON|Maxime","21:52.586",12,"01:44.893",0],["FRIGNAC|Adam","21:56.370",12,"01:44.289",0],["GUIVARCH|Nicolas","22:15.405",12,"01:46.152",0],["VASSEUR|Antoine","22:40.425",12,"01:45.772",0],["MESSAOUI|Benjamin","21:53.341",11,"01:48.573",0],["REY|Tanguy","11:03.294",6,"01:45.322",0],["GENTHIALON|Philippe","07:33.276",4,"01:47.167",0]] },
    { label: "Course 2", mult: 1.5, rows: [["HEDOUIN|Nathan","20:33.502",12,"01:41.785",0],["TABY|Bruno","20:41.149",12,"01:42.737",0],["DELICOURT|Pol","20:45.726",12,"01:43.115",0],["ACKER|Thomas","20:47.064",12,"01:42.556",0],["BOST|Matthew","20:54.619",12,"01:43.195",0],["DESCHAMPS|Jules","20:55.458",12,"01:42.786",0],["LAMMERS|Sven Olav","20:58.090",12,"01:42.535",0],["MAUFROY|Alexandre","21:04.128",12,"01:43.355",0],["BONNAVION|Benoit","21:07.515",12,"01:43.311",0],["BRESSO|Gaël","21:13.480",12,"01:43.932",0],["FREGEAI|Matéo","21:14.950",12,"01:43.597",0],["MONVAILLIER|Alexis","21:16.076",12,"01:42.576",10],["FRIGNAC|Adam","21:17.863",12,"01:43.548",0],["BONGIOVANNI|Tanguy","21:24.906",12,"01:43.540",0],["DEUIL|Lucas","21:26.988",12,"01:44.665",0],["BORAS DELATTRE|Guillaume","21:37.432",12,"01:44.024",0],["FRAGNET|Théo","21:38.663",12,"01:44.510",0],["GUIVARCH|Nicolas","21:49.484",12,"01:45.954",0],["VASSEUR|Antoine","21:58.189",12,"01:46.182",0],["BESLAY|Lino","18:34.409",10,"01:44.935",0],["MESSAOUI|Benjamin","10:10.405",5,"01:47.290",0],["MOREAU|Nicolas","04:00.541",2,"01:55.341",0],["CHANSON|Maxime","02:10.037",1,"02:10.038",0]] }
  ] },
  { num: 3, circuit: "Chang", date: "21/11/2023", pole: "HEDOUIN|Nathan", races: [
    { label: "Course 1", mult: 1, rows: [["HEDOUIN|Nathan","21:11.003",13,"01:37.292",0],["LAMMERS|Sven Olav","21:23.609",13,"01:37.831",0],["TABY|Bruno","21:31.324",13,"01:37.723",0],["MOREAU|Nicolas","21:31.578",13,"01:38.103",0],["MAUFROY|Alexandre","21:32.428",13,"01:38.390",0],["BORAS DELATTRE|Guillaume","21:36.250",13,"01:38.515",0],["ACKER|Thomas","21:42.402",13,"01:38.557",0],["BONGIOVANNI|Tanguy","21:46.752",13,"01:38.192",0],["DELICOURT|Pol","21:47.280",13,"01:38.205",0],["FRIGNAC|Adam","21:55.971",13,"01:38.792",0],["WASSE|Theo","21:57.265",13,"01:38.652",0],["DEBAIN|Luc","21:59.484",13,"01:38.570",0],["BESLAY|Lino","22:07.496",13,"01:39.246",0],["MESSAOUI|Benjamin","22:27.439",13,"01:38.757",0],["FRAGNET|Théo","22:46.001",13,"01:39.984",0],["LAGRUE|Maxence","21:18.603",11,"01:39.106",0]] },
    { label: "Course 2", mult: 1.5, rows: [["HEDOUIN|Nathan","21:09.497",13,"01:37.068",0],["LAMMERS|Sven Olav","21:16.041",13,"01:37.557",0],["MOREAU|Nicolas","21:20.051",13,"01:37.682",0],["BONGIOVANNI|Tanguy","21:21.669",13,"01:37.823",0],["DELICOURT|Pol","21:22.966",13,"01:37.748",0],["TABY|Bruno","21:30.262",13,"01:37.545",0],["DEBAIN|Luc","21:40.429",13,"01:38.355",0],["ACKER|Thomas","21:42.022",13,"01:38.190",10],["MAUFROY|Alexandre","21:47.064",13,"01:38.184",10],["FRIGNAC|Adam","21:51.241",13,"01:38.792",0],["MESSAOUI|Benjamin","21:53.523",13,"01:38.591",0],["BORAS DELATTRE|Guillaume","21:57.930",13,"01:38.521",0],["LAGRUE|Maxence","22:04.208",13,"01:39.271",0],["FRAGNET|Théo","22:13.021",13,"01:39.870",0],["BESLAY|Lino","22:24.183",13,"01:38.421",0]] }
  ] },
  { num: 4, circuit: "Estoril", date: "05/12/2023", pole: "HEDOUIN|Nathan", races: [
    { label: "Course 1", mult: 1, rows: [["HEDOUIN|Nathan","20:33.052",13,"01:34.079",0],["BONGIOVANNI|Tanguy","20:52.319",13,"01:34.742",0],["LAMMERS|Sven Olav","20:52.355",13,"01:34.712",0],["TABY|Bruno","20:56.502",13,"01:34.933",0],["DELICOURT|Pol","21:03.196",13,"01:34.953",10],["MONVAILLIER|Alexis","21:05.390",13,"01:34.433",0],["ACKER|Thomas","21:08.325",13,"01:35.241",0],["MOREAU|Nicolas","21:21.014",13,"01:35.426",0],["LAGRUE|Maxence","21:25.037",13,"01:35.896",0],["BORAS DELATTRE|Guillaume","21:27.090",13,"01:35.796",0],["MESSAOUI|Benjamin","21:27.773",13,"01:36.019",0],["TOMCZYK|Marin","21:32.316",13,"01:36.185",15],["BRESSO|Gaël","21:41.333",13,"01:36.442",0],["FEUILLATRE|Rémi","21:44.103",13,"01:35.610",0],["GENTHIALON|Philippe","21:56.362",13,"01:37.604",0],["FRAGNET|Théo","22:12.300",13,"01:37.599",0],["DEUIL|Lucas","20:34.959",12,"01:37.067",0],["GINGEMBRE|Thibaut","18:29.766",11,"01:36.886",0],["FRIGNAC|Adam","17:46.455",9,"01:37.583",0]] },
    { label: "Course 2", mult: 1.5, rows: [["HEDOUIN|Nathan","20:31.442",13,"01:33.673",0],["BONGIOVANNI|Tanguy","20:52.978",13,"01:34.720",0],["DELICOURT|Pol","20:52.988",13,"01:34.951",0],["TABY|Bruno","21:00.694",13,"01:35.020",0],["FEUILLATRE|Rémi","21:03.758",13,"01:35.332",0],["LAMMERS|Sven Olav","21:09.255",13,"01:34.724",15],["ACKER|Thomas","21:09.275",13,"01:35.296",0],["MOREAU|Nicolas","21:13.416",13,"01:35.071",0],["BRESSO|Gaël","21:18.997",13,"01:35.748",0],["LAGRUE|Maxence","21:36.187",13,"01:36.872",0],["FRAGNET|Théo","21:47.143",13,"01:36.499",0],["FRIGNAC|Adam","21:47.195",13,"01:36.350",0],["BORAS DELATTRE|Guillaume","21:48.183",13,"01:35.937",0],["GENTHIALON|Philippe","21:57.417",13,"01:37.423",0],["DEUIL|Lucas","20:34.876",12,"01:37.225",0],["MESSAOUI|Benjamin","20:35.479",12,"01:36.397",0],["GINGEMBRE|Thibaut","02:16.001",1,"02:16.002",0]] }
  ] },
  { num: 5, circuit: "Watkins Glen", date: "06/02/2024", pole: "HEDOUIN|Nathan", races: [
    { label: "Course 1", mult: 1, rows: [["LAMMERS|Sven Olav","21:47.003",12,"01:46.639",0],["BECART|Romain","21:52.551",12,"01:46.878",0],["HEDOUIN|Nathan","21:55.243",12,"01:46.132",0],["TABY|Bruno","21:55.956",12,"01:47.279",0],["BRESSO|Gaël","22:00.099",12,"01:48.172",0],["FEUILLATRE|Rémi","22:02.595",12,"01:47.092",0],["MOREAU|Nicolas","22:02.941",12,"01:47.255",0],["DELICOURT|Pol","22:03.117",12,"01:46.865",0],["BOST|Matthew","22:05.089",12,"01:47.439",0],["MESSAOUI|Benjamin","22:10.588",12,"01:47.304",0],["ACKER|Thomas","22:17.434",12,"01:47.392",0],["FRAGNET|Théo","22:23.273",12,"01:49.016",0],["BONGIOVANNI|Tanguy","22:23.757",12,"01:46.920",0],["GUILBAUD|Ilan","22:30.803",12,"01:48.413",0],["TOMCZYK|Marin","22:36.412",12,"01:47.179",0],["FRIGNAC|Adam","22:39.219",12,"01:49.335",0],["GENTHIALON|Philippe","22:47.718",12,"01:48.919",0]] },
    { label: "Course 2", mult: 1.5, rows: [["HEDOUIN|Nathan","21:28.414",12,"01:46.087",0],["BECART|Romain","21:37.014",12,"01:46.853",0],["FEUILLATRE|Rémi","21:41.623",12,"01:46.860",0],["DELICOURT|Pol","21:46.483",12,"01:46.725",0],["MOREAU|Nicolas","21:51.533",12,"01:47.014",0],["BONGIOVANNI|Tanguy","21:53.252",12,"01:46.509",15],["TABY|Bruno","22:02.459",12,"01:46.907",0],["MESSAOUI|Benjamin","22:03.048",12,"01:46.893",0],["TOMCZYK|Marin","22:18.100",12,"01:47.519",0],["LAMMERS|Sven Olav","22:19.725",12,"01:47.223",0],["FRIGNAC|Adam","22:23.292",12,"01:48.994",0],["BRESSO|Gaël","22:23.867",12,"01:48.036",10],["GUILBAUD|Ilan","22:32.208",12,"01:48.881",0],["FRAGNET|Théo","22:32.217",12,"01:49.033",0],["GENTHIALON|Philippe","22:32.916",12,"01:48.556",0],["ACKER|Thomas","20:23.562",11,"01:47.761",0],["BOST|Matthew","15:14.257",8,"01:48.436",0]] }
  ] },
  { num: 6, circuit: "NE Ttassen (Autosport)", date: "19/03/2024", pole: "BONGIOVANNI|Tanguy", races: [
    { label: "Course 1", mult: 1, rows: [["LAMMERS|Sven Olav","21:20.036",13,"01:37.305",0],["DELICOURT|Pol","21:27.725",13,"01:37.611",0],["BONGIOVANNI|Tanguy","21:38.730",13,"01:36.918",0],["MOREAU|Nicolas","21:45.455",13,"01:38.222",0],["FRIGNAC|Adam","21:50.879",13,"01:38.600",0],["FRAGNET|Théo","22:43.820",13,"01:40.847",0],["ACKER|Thomas","22:44.469",13,"01:38.352",0],["BRESSO|Gaël","22:45.260",13,"01:39.268",0],["FEUILLATRE|Rémi","19:03.761",1,"19:03.777",0]] },
    { label: "Course 2", mult: 1.5, rows: [["LAMMERS|Sven Olav","21:18.694",13,"01:36.889",0],["DELICOURT|Pol","21:26.580",13,"01:37.783",0],["BONGIOVANNI|Tanguy","21:34.248",13,"01:37.203",0],["MOREAU|Nicolas","21:34.770",13,"01:37.526",0],["FRIGNAC|Adam","21:49.196",13,"01:38.888",0],["ACKER|Thomas","22:32.773",12,"01:39.283",0],["BRESSO|Gaël","22:32.994",12,"01:39.695",0],["FRAGNET|Théo","22:33.455",12,"01:41.382",0],["FEUILLATRE|Rémi","10:17.036",6,"01:37.620",0]] }
  ] },
  { num: 7, circuit: "Bugatti", date: "09/04/2024", pole: "FEUILLATRE|Rémi", races: [
    { label: "Course 1", mult: 1, rows: [["FEUILLATRE|Rémi","21:15.855",13,"01:37.362",0],["BECART|Romain","21:26.248",13,"01:37.832",0],["LAMMERS|Sven Olav","21:27.258",13,"01:37.770",0],["DELICOURT|Pol","21:38.513",13,"01:38.029",0],["MOREAU|Nicolas","21:48.772",13,"01:38.191",0],["ACKER|Thomas","21:51.393",13,"01:38.104",0],["FRIGNAC|Adam","21:59.499",13,"01:38.968",0],["MESSAOUI|Benjamin","22:03.462",13,"01:38.999",0],["DEUIL|Lucas","22:08.049",13,"01:39.130",0],["FRAGNET|Théo","22:08.515",13,"01:39.755",0],["BRESSO|Gaël","08:30.620",5,"01:38.631",0]] },
    { label: "Course 2", mult: 1.5, rows: [["BECART|Romain","21:23.224",13,"01:37.970",0],["ACKER|Thomas","21:29.883",13,"01:38.145",0],["LAMMERS|Sven Olav","21:31.378",13,"01:37.515",0],["DELICOURT|Pol","21:40.826",13,"01:38.030",0],["MOREAU|Nicolas","21:43.923",13,"01:37.886",0],["FEUILLATRE|Rémi","21:44.410",13,"01:37.225",0],["FRIGNAC|Adam","22:07.420",13,"01:39.540",0],["FRAGNET|Théo","22:20.065",13,"01:38.750",0],["DEUIL|Lucas","20:33.012",12,"01:39.474",0],["MESSAOUI|Benjamin","05:30.648",3,"01:45.014",0]] }
  ] },
  { num: 8, circuit: "Abu Dhabi", date: "07/05/2024", pole: "FEUILLATRE|Rémi", races: [
    { label: "Course 1", mult: 1, rows: [["FEUILLATRE|Rémi","15:02.917",7,"02:07.051",0],["FRIGNAC|Adam","15:06.066",7,"02:08.003",0],["BRESSO|Gaël","15:06.397",7,"02:08.042",0],["ACKER|Thomas","15:18.459",7,"02:07.968",0],["GENTHIALON|Philippe","15:29.485",7,"02:11.315",0],["MOREAU|Nicolas","15:34.348",7,"02:08.369",0],["MESSAOUI|Benjamin","15:40.264",7,"02:08.683",0]] },
    { label: "Course 2", mult: 1.5, rows: [["ACKER|Thomas","15:08.558",7,"02:08.240",0],["BRESSO|Gaël","15:11.283",7,"02:07.846",5],["FEUILLATRE|Rémi","15:19.163",7,"02:07.013",10],["MESSAOUI|Benjamin","15:22.244",7,"02:08.676",0],["MOREAU|Nicolas","15:24.471",7,"02:08.512",0],["GENTHIALON|Philippe","15:31.096",7,"02:11.154",0],["FRIGNAC|Adam","15:31.638",7,"02:08.497",0]] }
  ] },
];

// Pilotes, ordre du classement officiel : [NOM, Prénom, Écurie (fin de saison), Pénalité (points retirés), [points R1..R8] (null = absent)]
// Total officiel = somme des manches − pénalité (aucune manche retirée).
export const S7_PILOTS = [
  ["HEDOUIN", "Nathan", "Perma BAN", 0, [77, 77, 77, 77, 71, null, null, null]],
  ["LAMMERS", "Sven Olav", "El Plan Racing", 33, [67.5, 33, 67.5, 48, 42, 75, 60, null]],
  ["DELICOURT", "Pol", "Gulf Racing Team", 37, [54, 56, 37, 54, 42, 67.5, 50, null]],
  ["MOREAU", "Nicolas", "MEKA SimRacing", 37, [21, 16, 56, 30, 41, 50, 45, 43]],
  ["ACKER", "Thomas", "Scuderia Ingesus", 34, [28, 32, 32, 35, 6, 38, 56.5, 65]],
  ["TABY", "Bruno", "Perma BAN", 0, [35, 67.5, 48, 50, 41, null, null, null]],
  ["FEUILLATRE", "Rémi", "", 0, [null, null, null, 29, 52, 25, 56, 68]],
  ["BONGIOVANNI", "Tanguy", "TBG Racing", 0, [null, 11, 42, 67.5, 27, 62, null, null]],
  ["FRIGNAC", "Adam", "Gulf Racing Team", 10, [40, 4.5, 20, 6, 9, 45, 35, 48]],
  ["BRESSO", "Gaël", "Scuderia Ingesus", 0, [0, 18, null, 18, 24, 33, 6, 64.5]],
  ["BECART", "Romain", "", 0, [null, null, null, null, 67.5, null, 72, null]],
  ["MAUFROY", "Alexandre", "", 0, [56, 28, 33, null, null, null, null, null]],
  ["MESSAOUI", "Benjamin", "MEKA SimRacing", 0, [null, 0, 11, 6, 26, null, 24, 44]],
  ["FRAGNET", "Théo", "Scuderia Ingesus", 4, [9, 4, 4, 9, 7, 34, 26, null]],
  ["FREGEAI", "Matéo", "El Plan Racing", 0, [45, 27, null, null, null, null, null, null]],
  ["DESCHAMPS", "Jules", "Aaaaaaaeeuhhh Racing", 0, [15, 38, null, null, null, null, null, null]],
  ["GENTHIALON", "Philippe", "Team GRV", 0, [1.5, 0, null, 4, 1.5, null, null, 42]],
  ["BOST", "Matthew", "", 0, [7, 30, null, null, 10, null, null, null]],
  ["MONVAILLIER", "Alexis", "Perma BAN", 0, [null, 30, null, 16, null, null, null, null]],
  ["BORAS DELATTRE", "Guillaume", "TBG Racing", 0, [0, 0, 22, 12.5, null, null, null, null]],
  ["DEUIL", "Lucas", "", 0, [0, 2.5, null, 1.5, null, null, 25, null]],
  ["LAGRUE", "Maxence", "", 0, [null, null, 4.5, 22, null, null, null, null]],
  ["GUILBAUD", "Ilan", "", 0, [20, null, null, null, 6.5, null, null, null]],
  ["DEBAIN", "Luc", "", 0, [null, null, 25, null, null, null, null, null]],
  ["TOMCZYK", "Marin", "", 0, [null, null, null, 4, 16, null, null, null]],
  ["BONNAVION", "Benoit", "Gulf Racing Team", 0, [0, 15, null, null, null, null, null, null]],
  ["DARGELOS", "Teva", "The Boo Bees", 0, [10.5, null, null, null, null, null, null, null]],
  ["WASSE", "Theo", "", 0, [null, null, 6, null, null, null, null, null]],
  ["BESLAY", "Lino", "El Plan Racing", 0, [null, 0, 4.5, null, null, null, null, null]],
  ["VOLPATTI", "Ange", "Team GRV", 0, [2, 0, null, null, null, null, null, null]],
  ["VASSEUR", "Antoine", "", 0, [1, 0, null, null, null, null, null, null]],
  ["GUIVARCH", "Nicolas", "The Boo Bees", 0, [0, 0, null, null, null, null, null, null]],
  ["GINGEMBRE", "Thibaut", "Les pros du gravier", 0, [null, null, null, 0, null, null, null, null]],
  ["CHANSON", "Maxime", "Aaaaaaaeeuhhh Racing", 0, [0, 0, null, null, null, null, null, null]],
  ["GIRARD", "Esteban", "The Boo Bees", 0, [0, null, null, null, null, null, null, null]],
  ["REY", "Tanguy", "Team GRV", 0, [null, 0, null, null, null, null, null, null]]
];

// Classement officiel des écuries : [écurie, points]
// Règle : somme des points de tous les pilotes de l'écurie, avant leurs pénalités individuelles.
export const S7_TEAM_STANDINGS = [
  ["Perma BAN", 666.5], ["Gulf Racing Team", 583], ["Scuderia Ingesus", 549], ["El Plan Racing", 469.5],
  ["MEKA SimRacing", 413], ["TBG Racing", 244], ["Aaaaaaaeeuhhh Racing", 53], ["Team GRV", 51],
  ["The Boo Bees", 10.5], ["Les pros du gravier", 0]
];

// Lien avec les comptes du site : "NOM|Prénom" -> identifiant du compte (mêmes comptes que la saison 8).
export const S7_UIDS = {
  "HEDOUIN|Nathan": "QqVSFexFqAcfKWERNp5IlChAF9A3",
  "MOREAU|Nicolas": "O7ic6PWOXhYeR6KQfkcSaWoHYbn2",
  "FEUILLATRE|Rémi": "6XD0uNDedYgMHiP8IrhxGlUOK1o1",
  "BECART|Romain": "R4wJHLoBExOj9ct3nF1Wx4KHiz62",
  "MAUFROY|Alexandre": "ivJHGsgE1cgaky3G6xZz8jHn9IU2",
  "MESSAOUI|Benjamin": "A8yExY7HYgh27He5evQssDY8kSb2",
  "GUILBAUD|Ilan": "LUeTEMz6wHhgQebVHokawdlPjIx2",
  "TOMCZYK|Marin": "GTfgdtYOkRT1t9YRYQeMoUSaej82"
};

// Résultats calculés de chaque course : race.res = [{ key, pos, time, laps, best, pen, pts }] (points de course, hors bonus de pole).
S7_ROUNDS.forEach(r => r.races.forEach(race => {
  race.res = race.rows.map(([key, time, laps, best, pen], i) => ({
    key, pos: i + 1, time, laps, best, pen,
    pts: i < S7_SCALE.length ? S7_SCALE[i] * race.mult : 0
  }));
}));

// Statistiques course par course d'un pilote (utilisé par la fiche et par profile.js).
export function s7RaceStats(key) {
  const s = { races: 0, wins: 0, podiums: 0, poles: 0 };
  S7_ROUNDS.forEach(r => {
    if (r.pole === key) s.poles++;
    r.races.forEach(race => {
      const x = race.res.find(e => e.key === key); if (!x) return;
      s.races++;
      if (x.pos === 1) s.wins++;
      if (x.pos <= 3) s.podiums++;
    });
  });
  return s;
}

/* ======================== AFFICHAGE (estacup-s7.html uniquement) ======================== */

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt = (n) => String(n).replace(".", ",");
const capWord = (w) => w.toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
const teamLabel = (t) => (String(t || "").trim() || "—");
const podiumClass = (rank) => (rank <= 3 ? `podium-${rank}` : "");
const joinNames = (list) => list.length <= 1 ? list.join("") : `${list.slice(0, -1).join(", ")} et ${list[list.length - 1]}`;
const roundLabel = (r) => r.circuit ? `R${r.num} · ${r.circuit}` : `Round ${r.num}`;

const PILOTS = S7_PILOTS.map(([last, first, team, pen, rounds], i) => {
  const raw = rounds.reduce((s, v) => s + (v || 0), 0);
  return {
    key: `${last}|${first}`, last, first, team, pen, rounds,
    display: `${first} ${capWord(last)}`, short: capWord(last),
    raw, pts: raw - pen, rank: i + 1,
    starts: rounds.filter(v => v != null).length,
    best: Math.max(...rounds.map(v => v ?? -1)),
    uid: S7_UIDS[`${last}|${first}`] || null
  };
});
const byKey = new Map(PILOTS.map(p => [p.key, p]));
const TEAMS = S7_TEAM_STANDINGS.map(([team, pts], i) => ({ team, pts, rank: i + 1, members: PILOTS.filter(p => p.team === team) }));

const pilotLink = (p, label) => p
  ? `<button type="button" class="s9-link" data-pilot="${esc(p.key)}">${esc(label ?? p.display)}</button>`
  : esc(label ?? "");

/* ---------- Bilan ---------- */
function renderBilan() {
  const host = $("s7Bilan"); if (!host) return;
  const [p1, p2, p3] = PILOTS;
  const [t1, t2, t3] = TEAMS;
  const roundWinners = S7_ROUNDS.map(r => {
    const max = Math.max(...PILOTS.map(p => p.rounds[r.num - 1] ?? -1));
    return { r, max, who: PILOTS.filter(p => p.rounds[r.num - 1] === max) };
  });
  const bestRound = [...roundWinners].sort((a, b) => b.max - a.max)[0];
  const mostStarts = Math.max(...PILOTS.map(p => p.starts));
  const iron = PILOTS.filter(p => p.starts === mostStarts);
  const penalties = PILOTS.filter(p => p.pen > 0).sort((a, b) => b.pen - a.pen);
  const totalPen = penalties.reduce((s, p) => s + p.pen, 0);

  const step = (cls, rank, nameHtml, pts) => `
    <div class="s9-step ${cls}"><div class="s9-step-name">${nameHtml}</div><div class="s9-step-pts">${fmt(pts)} pts</div><div class="s9-step-block">${rank}</div></div>`;
  const card = (label, value, whoHtml, note = "") => `
    <article class="s9-record"><p class="s9-record-label">${label}</p><p class="s9-record-value">${value}</p>
    <p class="s9-record-who">${whoHtml}</p>${note ? `<p class="s9-record-note">${note}</p>` : ""}</article>`;
  const rule = (label, value, text) => `
    <article class="s9-record"><p class="s9-record-label">${label}</p><p class="s9-record-value" style="font-size:1.25rem">${value}</p>
    <p class="s9-record-note">${text}</p></article>`;

  host.innerHTML = `
    <p class="s9-lead">La Saison 7 de l'ESTACUP s'est courue en <strong>Formula 4 Brasil</strong> sur ${S7_ROUNDS.length} manches, d'octobre 2023 à mai 2024.
      Elle a réuni <strong>${PILOTS.length} pilotes</strong> et <strong>${TEAMS.length} écuries</strong>.
      ${pilotLink(p1)} remporte le titre avec ${fmt(p1.pts)} points en seulement ${p1.starts} manches, devant ${pilotLink(p2)} et ${pilotLink(p3)}.
      Chez les écuries, <strong>${esc(t1.team)}</strong> s'impose devant ${esc(t2.team)} et ${esc(t3.team)}.</p>
    <div class="s9-champs">
      <article class="s9-champ">
        <p class="s9-champ-kicker">🏆 Champion pilotes</p>
        <p class="s9-champ-name">${pilotLink(p1)}</p>
        <p class="s9-champ-sub">${esc(teamLabel(p1.team))}</p>
        <div class="s9-champ-stats">
          <div><b>${fmt(p1.pts)}</b><span>Points</span></div>
          <div><b>${p1.starts}</b><span>Manches</span></div>
          <div><b>${fmt(p1.best)}</b><span>Meilleure manche</span></div>
        </div>
      </article>
      <article class="s9-champ">
        <p class="s9-champ-kicker">🏆 Champion écuries</p>
        <p class="s9-champ-name">${esc(t1.team)}</p>
        <p class="s9-champ-sub">${joinNames(t1.members.map(p => pilotLink(p)))}</p>
        <div class="s9-champ-stats">
          <div><b>${fmt(t1.pts)}</b><span>Points</span></div>
          <div><b>${t1.members.length}</b><span>Pilotes</span></div>
        </div>
      </article>
    </div>
    <div class="s9-podiums">
      <div class="s9-podium"><h4>Podium final pilotes</h4><div class="s9-steps">
        ${step("p2", 2, pilotLink(p2), p2.pts)}${step("p1", 1, pilotLink(p1), p1.pts)}${step("p3", 3, pilotLink(p3), p3.pts)}
      </div></div>
      <div class="s9-podium"><h4>Podium final écuries</h4><div class="s9-steps">
        ${step("p2", 2, esc(t2.team), t2.pts)}${step("p1", 1, esc(t1.team), t1.pts)}${step("p3", 3, esc(t3.team), t3.pts)}
      </div></div>
    </div>
    <div class="s9-tiles">
      <div class="s9-tile"><b>${S7_ROUNDS.length}</b><span>Manches</span></div>
      <div class="s9-tile"><b>${PILOTS.length}</b><span>Pilotes</span></div>
      <div class="s9-tile"><b>${TEAMS.length}</b><span>Écuries</span></div>
      <div class="s9-tile"><b>${Math.max(...S7_ROUNDS.map(r => PILOTS.filter(p => p.rounds[r.num - 1] != null).length))}</b><span>Record de partants</span></div>
    </div>

    <h3 class="s9-h">Règlement et format</h3>
    <div class="s9-records">
      ${rule("Voiture", "Formula 4 Brasil", "Monoplace unique pour toute la saison, sur 8 manches.")}
      ${rule("Barème par course", "30 · 27 · 24 · 20 · 18 → 1 pt", "Du 1er au 15e : 30, 27, 24, 20, 18, 16, 14, 12, 10, 8, 6, 4, 3, 2, 1. Aucun point à partir de la 16e place.")}
      ${rule("Format des manches", "2 courses", "La Course 2 rapporte 1,5 fois les points du barème. +2 points pour la pole (meilleur tour des qualifications) ; le meilleur tour en course ne rapporte rien.")}
      ${rule("Classement pilotes", "Toutes les manches comptent", "Aucune manche n'est retirée. Les pénalités sont des points retirés du total en fin de saison.")}
      ${rule("Classement écuries", "Tous les pilotes comptent", "Les points de tous les pilotes de l'écurie s'additionnent, avant leurs pénalités individuelles.")}
    </div>

    <h3 class="s9-h">Records et faits marquants</h3>
    <div class="s9-records">
      ${card("Meilleure manche", `${fmt(bestRound.max)} pts`, joinNames(bestRound.who.map(p => pilotLink(p))),
        `Atteint ${roundWinners.filter(x => x.max === bestRound.max).length} fois : ${roundWinners.filter(x => x.max === bestRound.max).map(x => esc(roundLabel(x.r))).join(", ")}.`)}
      ${(() => {
        const ws = PILOTS.map(p => ({ p, s: s7RaceStats(p.key) }));
        const mw = Math.max(...ws.map(x => x.s.wins)), mf = Math.max(...ws.map(x => x.s.poles));
        const nRaces = S7_ROUNDS.reduce((n, r) => n + r.races.length, 0);
        return card("Le plus de victoires", `${mw}/${nRaces} courses`, joinNames(ws.filter(x => x.s.wins === mw).map(x => pilotLink(x.p)))) +
          card("Le plus de poles", `${mf}/${S7_ROUNDS.length}`, joinNames(ws.filter(x => x.s.poles === mf).map(x => pilotLink(x.p))));
      })()}
      ${card("Le plus de manches disputées", `${mostStarts}/${S7_ROUNDS.length}`, joinNames(iron.map(p => pilotLink(p))))}
      ${card("Pénalités", `${fmt(totalPen)} pts retirés`, joinNames(penalties.map(p => `${pilotLink(p)} (−${fmt(p.pen)})`)), "Points retirés du classement pilotes ; ils restent comptés pour les écuries.")}
    </div>

    <h3 class="s9-h">Vainqueurs des manches <small>meilleur total de points de la manche</small></h3>
    <div style="overflow:auto"><table class="s9-table"><thead><tr><th>Manche</th><th>Meilleur total</th><th class="num">Points</th><th class="num">Partants</th></tr></thead><tbody>
      ${roundWinners.map(x => `<tr><td>${esc(roundLabel(x.r))}</td><td>🏆 ${joinNames(x.who.map(p => pilotLink(p)))}</td><td class="num">${fmt(x.max)}</td>
        <td class="num">${PILOTS.filter(p => p.rounds[x.r.num - 1] != null).length}</td></tr>`).join("")}
    </tbody></table></div>`;
}

/* ---------- Grille des points ---------- */
function renderGrid() {
  const host = $("s7Grid"); if (!host) return;
  const max = Math.max(...PILOTS.flatMap(p => p.rounds.map(v => v ?? 0)));
  // Intensité de la case = part du meilleur score de manche de la saison (une seule teinte).
  const cellStyle = (v) => {
    if (v == null) return "";
    if (v === 0) return "background:#1C1E45;color:#A9ACCF";
    const a = 0.25 + 0.75 * (v / max);
    return `background:rgba(91,92,240,${a.toFixed(2)});color:#F4F4FB`;
  };
  let html = `
    <ul class="s9-grid-key">
      <li><span class="s9-cell" style="background:rgba(91,92,240,1);color:#F4F4FB">77</span>Beaucoup de points</li>
      <li><span class="s9-cell" style="background:rgba(91,92,240,.35);color:#F4F4FB">6</span>Peu de points</li>
      <li><span class="s9-cell c-zero">0</span>Aucun point</li>
      <li><span class="s9-cell c-none">·</span>Absent</li>
    </ul>
    <div class="s9-grid-wrap"><table class="s9-grid"><thead><tr><th></th><th class="s9-grid-name">Pilote</th>
      ${S7_ROUNDS.map(r => `<th>R${r.num}${r.circuit ? `<br><span style="font-weight:400;text-transform:none">${esc(r.circuit)}</span>` : ""}</th>`).join("")}
      <th>Pén.</th><th>Pts</th></tr></thead><tbody>`;
  PILOTS.forEach(p => {
    html += `<tr><td class="s9-grid-rank">${p.rank}</td><td class="s9-grid-name">${pilotLink(p, `${p.last} ${p.first}`)}</td>
      ${p.rounds.map(v => `<td class="s9-cell ${v == null ? "c-none" : ""}" style="${cellStyle(v)}">${v == null ? "·" : fmt(v)}</td>`).join("")}
      <td class="s9-grid-total" style="color:${p.pen ? "#f87171" : "var(--text-muted)"};font-weight:600">${p.pen ? `−${fmt(p.pen)}` : "—"}</td>
      <td class="s9-grid-total">${fmt(p.pts)}</td></tr>`;
  });
  host.innerHTML = html + `</tbody></table></div>`;
}

/* ---------- Résultats des manches ---------- */
function raceTableHtml(race) {
  let html = `<div style="overflow:auto"><table class="race-table"><thead><tr><th>Pos.</th><th>Pilote</th><th>Écurie</th>
    <th>Temps</th><th>Tours</th><th>Meilleur tour</th><th>Pénalité</th><th>Points</th></tr></thead><tbody>`;
  race.res.forEach(x => {
    const p = byKey.get(x.key);
    html += `<tr class="${podiumClass(x.pos)}"><td>${x.pos}</td><td>${pilotLink(p, p ? `${p.last} ${p.first}` : x.key)}</td><td>${esc(teamLabel(p?.team))}</td>
      <td>${esc(x.time)}</td><td>${x.laps}</td><td>${esc(x.best)}</td>
      <td>${x.pen ? `<span style="color:#f87171">+${x.pen} s</span>` : ""}</td>
      <td><strong>${fmt(x.pts)}</strong></td></tr>`;
  });
  html += `</tbody></table></div>`;
  return html;
}

function renderRounds() {
  const host = $("s7Rounds"); if (!host) return;
  host.innerHTML = `<p class="muted-note" style="margin-top:0">Deux courses par manche : la Course 2 rapporte 1,5 fois les points du barème. La pole (meilleur tour des qualifications) rapporte 2 points, ajoutés au total de la manche.</p>
    <ul id="s7RaceList" style="list-style:none;padding:0;margin:0"></ul>`;
  const ul = $("s7RaceList");
  [...S7_ROUNDS].reverse().forEach(round => {
    const card = document.createElement("li");
    card.className = "course-box";
    card.style.cssText = "margin-bottom:1.5rem;padding:1.5rem;";
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:1rem;flex-wrap:wrap;border-bottom:1px solid rgba(148,163,184,0.2);padding-bottom:0.75rem;margin-bottom:1rem;">
        <h4 style="margin:0;font-size:1.25rem;color:var(--accent-light,#9A9BFF);text-transform:uppercase;letter-spacing:1px;">🏁 Manche ${round.num} - ${esc(round.circuit)}</h4>
        <span style="color:var(--text-secondary,#A9ACCF);font-weight:600;font-size:0.9rem;">${esc(round.date)}</span>
      </div>
      <p class="muted-note" style="margin:0 0 1rem">Pole : ${pilotLink(byKey.get(round.pole))} (+2 pts)</p>`;
    const btnGroup = document.createElement("div");
    btnGroup.style.cssText = "display:flex;gap:0.5rem;flex-wrap:wrap;";
    const details = document.createElement("div");
    details.style.marginTop = "1rem";
    const panels = round.races.map(race => ({
      label: `${race.label}${race.mult !== 1 ? ` (×${fmt(race.mult)})` : ""} · ${race.res.length} pilotes`,
      html: raceTableHtml(race)
    }));
    panels.forEach(panel => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "race-btn";
      btn.style.cssText = "flex:1;text-align:center;font-weight:600;";
      btn.textContent = panel.label;
      const box = document.createElement("div");
      box.className = "race-classification";
      box.style.cssText = "display:none;margin-top:1rem;";
      box.innerHTML = panel.html;
      details.appendChild(box);
      btn.addEventListener("click", () => {
        const opening = box.style.display === "none";
        details.querySelectorAll(".race-classification").forEach(d => (d.style.display = "none"));
        btnGroup.querySelectorAll(".race-btn").forEach(b => (b.style.borderColor = ""));
        if (opening) { box.style.display = "block"; btn.style.borderColor = "var(--accent-primary,#5B5CF0)"; }
      });
      btnGroup.appendChild(btn);
    });
    card.appendChild(btnGroup);
    card.appendChild(details);
    ul.appendChild(card);
  });
}

/* ---------- Classements ---------- */
function renderPilotStandings() {
  const host = $("estacupPilotStandings"); if (!host) return;
  let html = `<p class="muted-note" style="margin-top:0">Classement officiel : somme des points de toutes les manches, moins les pénalités. Cliquez sur un pilote pour ouvrir sa fiche.</p>
    <div style="overflow:auto"><table class="table-standings"><thead><tr><th>#</th><th>Pilote</th><th>Écurie</th><th>Points</th><th>Pénalité</th><th>Manches</th></tr></thead><tbody>`;
  PILOTS.forEach(p => {
    html += `<tr class="${podiumClass(p.rank)}"><td><span class="rank-badge">${p.rank}</span></td><td class="pilot-name-cell">${pilotLink(p, `${p.last} ${p.first}`)}</td>
      <td>${esc(teamLabel(p.team))}</td><td><strong>${fmt(p.pts)}</strong></td>
      <td>${p.pen ? `<span style="color:#f87171">−${fmt(p.pen)}</span>` : "—"}</td><td>${p.starts}</td></tr>`;
  });
  host.innerHTML = html + "</tbody></table></div>";
}

function renderTeamStandings() {
  const host = $("estacupTeamStandings"); if (!host) return;
  let html = `<p class="muted-note" style="margin-top:0">Classement officiel : les points de tous les pilotes de l'écurie s'additionnent, avant leurs pénalités individuelles.</p>
    <div style="overflow:auto"><table class="table-standings"><thead><tr><th>#</th><th>Écurie</th><th>Pilotes</th><th>Points</th></tr></thead><tbody>`;
  TEAMS.forEach(t => {
    html += `<tr class="${podiumClass(t.rank)}"><td><span class="rank-badge">${t.rank}</span></td><td><strong>${esc(t.team)}</strong></td>
      <td>${t.members.map(p => pilotLink(p, p.short)).join(", ") || "—"}</td><td><strong>${fmt(t.pts)}</strong></td></tr>`;
  });
  host.innerHTML = html + "</tbody></table></div>";
}

/* ---------- Fiche pilote ---------- */
function openPilot(key) {
  const p = byKey.get(key); if (!p) return;
  const dlg = $("pilotDialog"), body = $("pilotDialogBody");
  const maxRound = Math.max(1, ...p.rounds.map(v => v ?? 0));
  const rows = S7_ROUNDS.map((r, i) => {
    const v = p.rounds[i];
    const places = r.races.map(race => {
      const x = race.res.find(e => e.key === p.key);
      return x ? `${race.label.replace("Course ", "C")} : P${x.pos}` : "";
    }).concat(r.pole === p.key ? ["Pole (+2)"] : []).filter(Boolean).join(" · ");
    return `<tr><td>${esc(roundLabel(r))}${places ? `<br><span class="muted-note" style="font-size:.8rem">${places}</span>` : ""}</td>
      <td style="width:55%"><div class="s9-bar">${v != null ? `<i style="width:${Math.round((v / maxRound) * 100)}%;max-width:220px"></i><span>${fmt(v)}</span>` : `<span class="muted-note">absent</span>`}</div></td></tr>`;
  }).join("");
  const st = s7RaceStats(p.key);
  body.innerHTML = `
    <div class="s9-fiche">
      <div class="s9-fiche-head">
        <div class="s9-fiche-rank">P${p.rank}</div>
        <div><h3 id="pilotDialogTitle">${esc(p.display)}</h3>
        <p>${esc(p.team || "Sans écurie")}${p.uid ? ' · <span style="color:var(--accent-light)">✓ Compte MEKA relié</span>' : ""}</p></div>
      </div>
      <div class="s9-fiche-tiles">
        <div class="s9-tile"><b>${fmt(p.pts)}</b><span>Points</span></div>
        <div class="s9-tile"><b>${p.starts}</b><span>Manches</span></div>
        <div class="s9-tile"><b>${fmt(p.best)}</b><span>Meilleure manche</span></div>
        <div class="s9-tile"><b>${p.pen ? `−${fmt(p.pen)}` : "0"}</b><span>Pénalité</span></div>
        <div class="s9-tile"><b>${st.races}</b><span>Courses</span></div>
        <div class="s9-tile"><b>${st.wins}</b><span>Victoires</span></div>
        <div class="s9-tile"><b>${st.podiums}</b><span>Podiums</span></div>
        <div class="s9-tile"><b>${st.poles}</b><span>Poles</span></div>
      </div>
      <h4>Points par manche</h4>
      <table class="s9-table"><tbody>${rows}</tbody></table>
      <p class="muted-note" style="margin:.5rem 0 0">Total des manches <strong>${fmt(p.raw)}</strong>${p.pen ? ` − pénalité ${fmt(p.pen)}` : ""} → <strong>${fmt(p.pts)} pts</strong> au classement final.</p>
    </div>`;
  if (typeof dlg.showModal === "function") { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute("open", "");
  dlg.scrollTop = 0;
}

function setupPilotDialog() {
  const dlg = $("pilotDialog"); if (!dlg) return;
  dlg.querySelector(".s9-dialog-close").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (ev) => { if (ev.target === dlg) dlg.close(); });
  document.addEventListener("click", (ev) => {
    const btn = ev.target.closest("[data-pilot]");
    if (btn) { ev.preventDefault(); openPilot(btn.dataset.pilot); }
  });
}

function setupNavigation() {
  const buttons = document.querySelectorAll('.menu button[data-section]');
  buttons.forEach(btn => btn.addEventListener("click", () => {
    buttons.forEach(b => b.classList.toggle("active", b === btn));
    document.querySelectorAll('.section').forEach(s => s.classList.add("hidden"));
    $(`section-${btn.dataset.section}`)?.classList.remove("hidden");
  }));
}

function init() {
  if (!$("s7Page")) return; // importé ailleurs (profil) : pas d'affichage
  setupNavigation();
  setupPilotDialog();
  renderBilan();
  renderGrid();
  renderRounds();
  renderPilotStandings();
  renderTeamStandings();
}
if (typeof document !== "undefined") {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
}
