// Altı ligin takım şablonları: muhtemel ilk 11'ler (Kasım 2026 araştırması).
// Oyuncular kaleci, sonra her hat soldan sağa (takımın hücum yönüne göre) sıralıdır.

export type TakimSablonu = { ad: string; dizilis: string; oyuncular: string[] };
export type LigSablonu = { id: string; ad: string; ulke: string; kaynak: string; takimlar: TakimSablonu[] };

export const LIGLER: LigSablonu[] = [
 {
  "id": "premier-lig",
  "ad": "Premier Lig",
  "ulke": "İngiltere",
  "kaynak": "Rotowire muhtemel 11, Kasım 2026",
  "takimlar": [
   {
    "ad": "Arsenal",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Raya",
     "Lewis-Skelly",
     "Konsa",
     "Gabriel",
     "Timber",
     "Rice",
     "Bruno G.",
     "Eze",
     "Odegaard",
     "Madueke",
     "Havertz"
    ]
   },
   {
    "ad": "Aston Villa",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Suzuki",
     "Maatsen",
     "Lindelof",
     "Pau Torres",
     "Cash",
     "Kamara",
     "J. Gomes",
     "Manzambi",
     "Buendia",
     "McGinn",
     "Jackson"
    ]
   },
   {
    "ad": "Bournemouth",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Petrovic",
     "Truffert",
     "A. Silva",
     "Hill",
     "Smith",
     "Adams",
     "Christie",
     "Tavernier",
     "Kluivert",
     "Rayan",
     "Evanilson"
    ]
   },
   {
    "ad": "Brentford",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Kelleher",
     "Lewis-Potter",
     "van den Berg",
     "Ajer",
     "Kayode",
     "Sangare",
     "Janelt",
     "Schade",
     "Jensen",
     "Ouattara",
     "Igor Thiago"
    ]
   },
   {
    "ad": "Brighton",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Verbruggen",
     "Boscagli",
     "Dunk",
     "Vuskovic",
     "Costinha",
     "Ayari",
     "Gross",
     "De Cuyper",
     "Hinshelwood",
     "Gomez",
     "Kostoulas"
    ]
   },
   {
    "ad": "Chelsea",
    "dizilis": "3-4-2-1",
    "oyuncular": [
     "Penders",
     "Acheampong",
     "Colwill",
     "Lacroix",
     "Palestra",
     "Caicedo",
     "Henderson",
     "Pedro Neto",
     "Palmer",
     "Quenda",
     "Rogers"
    ]
   },
   {
    "ad": "Coventry City",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Rushworth",
     "Dasilva",
     "Pinnock",
     "Thomas",
     "van Ewijk",
     "Yirenkyi",
     "Grimes",
     "Thomas-Asante",
     "Rudoni",
     "Sakamoto",
     "Cherif"
    ]
   },
   {
    "ad": "Crystal Palace",
    "dizilis": "3-4-2-1",
    "oyuncular": [
     "Henderson",
     "Disasi",
     "Richards",
     "Canvot",
     "Mitchell",
     "Kamada",
     "Wharton",
     "Khalaili",
     "McNeil",
     "Pino",
     "Mateta"
    ]
   },
   {
    "ad": "Everton",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Pickford",
     "Garner",
     "Tarkowski",
     "Branthwaite",
     "Rohl",
     "Armstrong",
     "Hackney",
     "Grealish",
     "Dewsbury-Hall",
     "Johnson",
     "Barry"
    ]
   },
   {
    "ad": "Fulham",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Leno",
     "Robinson",
     "Bassey",
     "Affengruber",
     "Castagne",
     "Berge",
     "Charles",
     "Iwobi",
     "King",
     "Bobb",
     "Gonzalo"
    ]
   },
   {
    "ad": "Hull City",
    "dizilis": "5-4-1",
    "oyuncular": [
     "Tzolakis",
     "Giles",
     "Ajayi",
     "Egan",
     "Herrington",
     "Coyle",
     "Stroud",
     "Iroegbunam",
     "Slater",
     "Belloumi",
     "McBurnie"
    ]
   },
   {
    "ad": "Ipswich",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Walton",
     "Davis",
     "O'Shea",
     "Diop",
     "Ouattara",
     "Palacios",
     "Luis",
     "Philogene",
     "Enciso",
     "Fatawu",
     "Emersonn"
    ]
   },
   {
    "ad": "Leeds United",
    "dizilis": "3-4-2-1",
    "oyuncular": [
     "Trafford",
     "Justin",
     "Bijol",
     "Muharemovic",
     "Gudmundsson",
     "Ampadu",
     "Tanaka",
     "Bogle",
     "Stach",
     "Okafor",
     "Calvert-Lewin"
    ]
   },
   {
    "ad": "Liverpool",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Alisson",
     "Kerkez",
     "Jacquet",
     "van Dijk",
     "Araujo",
     "Gravenberch",
     "Mac Allister",
     "Gakpo",
     "Wirtz",
     "Barcola",
     "Isak"
    ]
   },
   {
    "ad": "Manchester City",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Donnarumma",
     "Gvardiol",
     "Dias",
     "Khusanov",
     "M. Nunes",
     "Fernandez",
     "Anderson",
     "Doku",
     "Foden",
     "Ndiaye",
     "Haaland"
    ]
   },
   {
    "ad": "Manchester United",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Lammens",
     "Dalot",
     "Maguire",
     "Martinez",
     "Yoro",
     "Baleba",
     "Tielemans",
     "Cunha",
     "Bruno F.",
     "Amad",
     "Mbeumo"
    ]
   },
   {
    "ad": "Newcastle",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Hornicek",
     "Hall",
     "Schar",
     "Burn",
     "Dedic",
     "Joelinton",
     "Gonzalez",
     "Barnes",
     "Willock",
     "Murphy",
     "Osula"
    ]
   },
   {
    "ad": "Nottingham Forest",
    "dizilis": "3-4-2-1",
    "oyuncular": [
     "Sels",
     "Milenkovic",
     "Murillo",
     "Cunha",
     "Williams",
     "Schlager",
     "McAtee",
     "Munoz",
     "Ndoye",
     "Gibbs-White",
     "Delap"
    ]
   },
   {
    "ad": "Sunderland",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Roefs",
     "Reinildo",
     "Mukiele",
     "O'Nien",
     "Hume",
     "Sadiki",
     "Xhaka",
     "Angulo",
     "Fee",
     "Rigg",
     "Brobbey"
    ]
   },
   {
    "ad": "Tottenham",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Kinsky",
     "Robertson",
     "van Hecke",
     "van de Ven",
     "Porro",
     "Tonali",
     "Fernandes",
     "Tel",
     "Gallagher",
     "Kudus",
     "Marmoush"
    ]
   }
  ]
 },
 {
  "id": "la-liga",
  "ad": "La Liga",
  "ulke": "İspanya",
  "kaynak": "starting11.com 13. hafta, Kasım 2026",
  "takimlar": [
   {
    "ad": "Alavés",
    "dizilis": "3-5-2",
    "oyuncular": [
     "Sivera",
     "Valentini",
     "Koski",
     "Tenaglia",
     "Yusi",
     "Guevara",
     "A. Blanco",
     "P. Ibáñez",
     "Á. Pérez",
     "Boyé",
     "Toni Martínez"
    ]
   },
   {
    "ad": "Athletic Club",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Unai Simón",
     "Yuri",
     "Laporte",
     "A. Paredes",
     "H. Rincón",
     "Gerenabarrena",
     "P. Canales",
     "N. Williams",
     "R. Navarro",
     "Berenguer",
     "I. Williams"
    ]
   },
   {
    "ad": "Atlético Madrid",
    "dizilis": "4-4-2",
    "oyuncular": [
     "Oblak",
     "Grimaldo",
     "Hancko",
     "Le Normand",
     "Llorente",
     "Baena",
     "Barrios",
     "Koke",
     "G. Simeone",
     "J. Álvarez",
     "Lee Kang-In"
    ]
   },
   {
    "ad": "Barcelona",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Joan García",
     "Cancelo",
     "G. Martín",
     "Cubarsí",
     "Farinas",
     "Pedri",
     "Bernal",
     "Gordon",
     "Fermín",
     "Yamal",
     "Raphinha"
    ]
   },
   {
    "ad": "Celta Vigo",
    "dizilis": "3-4-3",
    "oyuncular": [
     "Radu",
     "M. Alonso",
     "Cáceres",
     "Javi Rodríguez",
     "Carreira",
     "Moriba",
     "Antañón",
     "Javi Rueda",
     "Driouech",
     "P. Durán",
     "Aspas"
    ]
   },
   {
    "ad": "Deportivo La Coruña",
    "dizilis": "4-4-2",
    "oyuncular": [
     "Leo Román",
     "Quagliata",
     "Loureiro",
     "Giménez",
     "Altimira",
     "Peke",
     "Soriano",
     "Amatucci",
     "Mella",
     "Nsongo",
     "Luismi"
    ]
   },
   {
    "ad": "Elche",
    "dizilis": "4-3-3",
    "oyuncular": [
     "Dituro",
     "Revivo",
     "Chust",
     "Redondo",
     "Rubén Sánchez",
     "Martim Neto",
     "Morcillo",
     "Houary",
     "G. Valera",
     "Fer Niño",
     "Cepeda"
    ]
   },
   {
    "ad": "Espanyol",
    "dizilis": "5-4-1",
    "oyuncular": [
     "Fortuño",
     "Vargas",
     "Hartman",
     "Cabrera",
     "El Hilali",
     "Dolan",
     "J. Hernández",
     "Expósito",
     "Pol Lozano",
     "Pere Milla",
     "R. Fernández"
    ]
   },
   {
    "ad": "Getafe",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Soria",
     "Mojica",
     "Dakonam",
     "Boselli",
     "Carvajal",
     "Terrats",
     "Mangala",
     "Mario Martín",
     "Satriano",
     "Andrés García",
     "Ünal"
    ]
   },
   {
    "ad": "Levante",
    "dizilis": "4-3-3",
    "oyuncular": [
     "Ryan",
     "Nacho Pérez",
     "Ndukwe",
     "Mandi",
     "Toljan",
     "Olasagasti",
     "H. Sotelo",
     "Reque",
     "Fernández",
     "Etta Eyong",
     "Brugui"
    ]
   },
   {
    "ad": "Málaga",
    "dizilis": "5-3-2",
    "oyuncular": [
     "A. Herrero",
     "Izan Merino",
     "Galilea",
     "Á. Pastor",
     "Puga",
     "Á. Recio",
     "D. Lorenzo",
     "R. Enríquez",
     "Larrubia",
     "Chupe",
     "Adrián Niño"
    ]
   },
   {
    "ad": "Osasuna",
    "dizilis": "4-3-3",
    "oyuncular": [
     "S. Herrera",
     "Santos",
     "Catena",
     "Boyomo",
     "Rosier",
     "Moi Gómez",
     "Torró",
     "Moncayola",
     "Raúl Moro",
     "Budimir",
     "Rubén García"
    ]
   },
   {
    "ad": "Racing Santander",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Agirrezabala",
     "J. Salinas",
     "Belocian",
     "Aarón Martín",
     "P. Ramón",
     "Prati",
     "Iván Martín",
     "Í. Vicente",
     "Canales",
     "Luque",
     "Pablo García"
    ]
   },
   {
    "ad": "Rayo Vallecano",
    "dizilis": "4-3-3",
    "oyuncular": [
     "Audero",
     "Pedrosa",
     "Mujaid",
     "Lejeune",
     "Rațiu",
     "Unai López",
     "Ciss",
     "Pedro Díaz",
     "Tsitaishvili",
     "Camello",
     "De Frutos"
    ]
   },
   {
    "ad": "Real Betis",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Vallés",
     "Fran García",
     "Natan",
     "Bartra",
     "Bellerín",
     "Roca",
     "Fornals",
     "Ezzalzouli",
     "Isco",
     "Antony",
     "Parrott"
    ]
   },
   {
    "ad": "Real Madrid",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Courtois",
     "Cucurella",
     "Huijsen",
     "Konaté",
     "Valverde",
     "Tchouaméni",
     "Bernardo",
     "Diomande",
     "Bellingham",
     "Güler",
     "Mbappé"
    ]
   },
   {
    "ad": "Real Sociedad",
    "dizilis": "4-4-2",
    "oyuncular": [
     "Remiro",
     "Aihen",
     "Jon Martín",
     "Zubeldia",
     "Aramburu",
     "Oyarzabal",
     "C. Soler",
     "Turrientes",
     "Gorrotxategi",
     "Óskarsson",
     "Kubo"
    ]
   },
   {
    "ad": "Sevilla",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Vlachodimos",
     "Suazo",
     "Kike Salas",
     "Sangante",
     "J. Iglesias",
     "Agoumé",
     "Fofana",
     "F. Correia",
     "Isaac",
     "Vargas",
     "Stassin"
    ]
   },
   {
    "ad": "Valencia",
    "dizilis": "5-3-2",
    "oyuncular": [
     "Dimitrievski",
     "Arnau Martínez",
     "de Haas",
     "Tárrega",
     "Pepelu",
     "Maffeo",
     "Mayol",
     "Rodríguez",
     "Javi Guerra",
     "Danjuma",
     "Sadiq"
    ]
   },
   {
    "ad": "Villarreal",
    "dizilis": "4-4-2",
    "oyuncular": [
     "Gulácsi",
     "C. Romero",
     "R. Veiga",
     "L. Costa",
     "Mouriño",
     "Moleiro",
     "Gueye",
     "Macia",
     "Buchanan",
     "Mikautadze",
     "Oluwaseyi"
    ]
   }
  ]
 },
 {
  "id": "serie-a",
  "ad": "Serie A",
  "ulke": "İtalya",
  "kaynak": "starting11.com 12. hafta, Kasım 2026",
  "takimlar": [
   {
    "ad": "AC Milan",
    "dizilis": "3-4-2-1",
    "oyuncular": [
     "Maignan",
     "Bocoum",
     "De Winter",
     "Gila",
     "Musah",
     "Rabiot",
     "Modrić",
     "D. Moreira",
     "Cissé",
     "Pulišić",
     "G. Ramos"
    ]
   },
   {
    "ad": "Atalanta",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Carnesecchi",
     "Bernasconi",
     "Kolašinac",
     "Scalvini",
     "Zappacosta",
     "Pasalić",
     "Éderson",
     "Zalewski",
     "De Ketelaere",
     "Elmas",
     "Krstović"
    ]
   },
   {
    "ad": "Bologna",
    "dizilis": "3-4-3",
    "oyuncular": [
     "Skorupski",
     "Theate",
     "Casale",
     "Darmian",
     "Alhassane",
     "Pobega",
     "Ferguson",
     "Zortea",
     "Cambiaghi",
     "Odgaard",
     "Bernardeschi"
    ]
   },
   {
    "ad": "Cagliari",
    "dizilis": "3-4-2-1",
    "oyuncular": [
     "Caprile",
     "Rodríguez",
     "Kofler",
     "Deiola",
     "Grandu",
     "Romano",
     "Adopo",
     "Obert",
     "Maldini",
     "Trepy",
     "Mendy"
    ]
   },
   {
    "ad": "Como",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "R. Sánchez",
     "Valle",
     "Kempf",
     "Jacobo Ramón",
     "Couto",
     "Milla",
     "Perrone",
     "Baturina",
     "Paz",
     "da Cunha",
     "Douvikas"
    ]
   },
   {
    "ad": "Fiorentina",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Gea",
     "João Mário",
     "Viery",
     "Drăgușin",
     "Á. Jiménez",
     "Inao Oulaï",
     "Ndour",
     "Njie",
     "Pote",
     "Mastantuono",
     "Pellegrino"
    ]
   },
   {
    "ad": "Frosinone",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Palmisani",
     "Cittadini",
     "Monterisi",
     "Calvani",
     "Oyono",
     "Calò",
     "Cichella",
     "Kvernadze",
     "Schmid",
     "Ghedjemis",
     "Fini"
    ]
   },
   {
    "ad": "Genoa",
    "dizilis": "3-4-2-1",
    "oyuncular": [
     "Bijlow",
     "Vásquez",
     "Østigård",
     "Marcandalli",
     "Ellertsson",
     "Traoré",
     "Wiafe",
     "Ehizibue",
     "Vítinha",
     "Messias",
     "Osmajić"
    ]
   },
   {
    "ad": "Inter",
    "dizilis": "3-5-2",
    "oyuncular": [
     "J. Martínez",
     "Bastoni",
     "Akanji",
     "C. Augusto",
     "Dimarco",
     "Zieliński",
     "Çalhanoğlu",
     "Barella",
     "Spence",
     "Mosconi",
     "Esposito"
    ]
   },
   {
    "ad": "Juventus",
    "dizilis": "4-4-2",
    "oyuncular": [
     "Vicario",
     "Cabal",
     "Lucumí",
     "Bremer",
     "Gatti",
     "Boga",
     "Douglas Luiz",
     "Koopmeiners",
     "McKennie",
     "Woltemade",
     "Kolo Muani"
    ]
   },
   {
    "ad": "Lazio",
    "dizilis": "4-3-3",
    "oyuncular": [
     "Mandas",
     "Leite",
     "Provstgaard",
     "Doekhi",
     "Mussolini",
     "Taylor",
     "Belahyane",
     "Frattesi",
     "Noslin",
     "Pinamonti",
     "Isaksen"
    ]
   },
   {
    "ad": "Lecce",
    "dizilis": "3-5-2",
    "oyuncular": [
     "Falcone",
     "Dembélé",
     "Gaspar",
     "Gabriel",
     "Gallo",
     "Maleh",
     "Ngom",
     "Kaba",
     "Veiga",
     "Ahmed Fatah",
     "Štulić"
    ]
   },
   {
    "ad": "Monza",
    "dizilis": "3-5-2",
    "oyuncular": [
     "Törnqvist",
     "Lucchesi",
     "Bakoune",
     "Carboni",
     "Mangas",
     "Colpani",
     "Colombo",
     "Foe Ondoa",
     "Touré",
     "Dany Mota",
     "Varela"
    ]
   },
   {
    "ad": "Napoli",
    "dizilis": "3-5-2",
    "oyuncular": [
     "Milinković-Savić",
     "Marín",
     "Rrahmani",
     "Beukema",
     "Olivera",
     "McTominay",
     "Gilmour",
     "De Bruyne",
     "Vergara",
     "Lang",
     "Højlund"
    ]
   },
   {
    "ad": "Parma",
    "dizilis": "3-5-2",
    "oyuncular": [
     "Daffara",
     "Britschgi",
     "Troilo",
     "Del Prato",
     "Valeri",
     "Keita",
     "Sierro",
     "Fabbian",
     "Cremaschi",
     "Touré",
     "Lontani"
    ]
   },
   {
    "ad": "Roma",
    "dizilis": "3-4-2-1",
    "oyuncular": [
     "Gollini",
     "Hermoso",
     "Ndicka",
     "Balerdi",
     "Wesley",
     "Koné",
     "Cristante",
     "Molina",
     "Rodrigo Mora",
     "Soulé",
     "Malen"
    ]
   },
   {
    "ad": "Sassuolo",
    "dizilis": "3-5-2",
    "oyuncular": [
     "Muric",
     "Ćaleta-Car",
     "Idzes",
     "Walukiewicz",
     "Doig",
     "Sulemana",
     "Matić",
     "Thorstvedt",
     "Cinquegrano",
     "Esposito",
     "Laurienté"
    ]
   },
   {
    "ad": "Torino",
    "dizilis": "3-4-1-2",
    "oyuncular": [
     "Perri",
     "Comuzzo",
     "Ismajli",
     "Coco",
     "Cacciamani",
     "Bragança",
     "Fitz-Jim",
     "Belghali",
     "Vlašić",
     "G. Simeone",
     "Kulenović"
    ]
   },
   {
    "ad": "Udinese",
    "dizilis": "3-4-2-1",
    "oyuncular": [
     "Okoye",
     "Solet",
     "Palma",
     "Abankwah",
     "Kamara",
     "Karlström",
     "Piotrowski",
     "Vojvoda",
     "Ekkelenkamp",
     "Zaniolo",
     "Davis"
    ]
   },
   {
    "ad": "Venezia",
    "dizilis": "3-5-2",
    "oyuncular": [
     "Stanković",
     "Jesus",
     "Moreno",
     "Halhal",
     "Haps",
     "Busio",
     "Helgason",
     "Kike Pérez",
     "Hainaut",
     "Adams",
     "Yeboah"
    ]
   }
  ]
 },
 {
  "id": "bundesliga",
  "ad": "Bundesliga",
  "ulke": "Almanya",
  "kaynak": "starting11.com 8. hafta, Ekim 2026",
  "takimlar": [
   {
    "ad": "1. FC Köln",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Schwäbe",
     "Sosa",
     "Lochoshvili",
     "Simpson-Pusey",
     "Sebulonsen",
     "Krauß",
     "Jóhannesson",
     "El Mala",
     "Moore",
     "Maina",
     "Bülter"
    ]
   },
   {
    "ad": "Augsburg",
    "dizilis": "3-4-2-1",
    "oyuncular": [
     "Dahmen",
     "Keitel",
     "Matsima",
     "Gouweleeuw",
     "Behrens",
     "Rieder",
     "Massengo",
     "Wolf",
     "Ibrahimović",
     "Kade",
     "Gregoritsch"
    ]
   },
   {
    "ad": "Bayer Leverkusen",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Flekken",
     "Gutiérrez",
     "Medina",
     "Tapsoba",
     "Quansah",
     "Fernández",
     "Aleix García",
     "Tella",
     "Maza",
     "A. Moreira",
     "Schick"
    ]
   },
   {
    "ad": "Bayern München",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Urbig",
     "Brown",
     "Tah",
     "Upamecano",
     "Stanišić",
     "Bischof",
     "Laimer",
     "Gnabry",
     "Olise",
     "Karl",
     "Kane"
    ]
   },
   {
    "ad": "Borussia Dortmund",
    "dizilis": "3-4-2-1",
    "oyuncular": [
     "Kobel",
     "Bensebaïni",
     "Schlotterbeck",
     "Anton",
     "Svensson",
     "Nmecha",
     "Sabitzer",
     "Ryerson",
     "Veerman",
     "Fábio Silva",
     "Guirassy"
    ]
   },
   {
    "ad": "Borussia Mönchengladbach",
    "dizilis": "3-4-2-1",
    "oyuncular": [
     "Nicolas",
     "Chiarodia",
     "Sander",
     "Hashioka",
     "Ullrich",
     "Neuhaus",
     "Uno",
     "Scally",
     "Mohya",
     "Stöger",
     "Machino"
    ]
   },
   {
    "ad": "Eintracht Frankfurt",
    "dizilis": "4-4-2",
    "oyuncular": [
     "Atubolu",
     "Baum",
     "Brassier",
     "Koch",
     "Collins",
     "Chaïbi",
     "Onyedika",
     "Aséko Nkili",
     "Dōan",
     "Burkardt",
     "Ebnoutalib"
    ]
   },
   {
    "ad": "Elversberg",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Kristof",
     "Günther",
     "Rohr",
     "Pinckert",
     "Gyamerah",
     "Poręba",
     "Keidel",
     "Krattenmacher",
     "Schmahl",
     "Petkov",
     "Mokwa"
    ]
   },
   {
    "ad": "Freiburg",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Backhaus",
     "Makengo",
     "Lienhart",
     "Ginter",
     "Treu",
     "Osterhage",
     "Eggestein",
     "Scherhant",
     "Suzuki",
     "Beste",
     "Höler"
    ]
   },
   {
    "ad": "Hamburger SV",
    "dizilis": "3-5-2",
    "oyuncular": [
     "Heuer Fernandes",
     "Omari",
     "Bornauw",
     "Nandja",
     "Møller Wolfe",
     "Muheim",
     "Grønbæk",
     "Adeline",
     "El Ouahdi",
     "Stange",
     "Moffi"
    ]
   },
   {
    "ad": "Hoffenheim",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Baumann",
     "Rots",
     "Machida",
     "Kabak",
     "Coufal",
     "Burger",
     "Avdullahu",
     "Hložek",
     "Asllani",
     "Kramarić",
     "Daghim"
    ]
   },
   {
    "ad": "Mainz 05",
    "dizilis": "3-5-2",
    "oyuncular": [
     "Schwolow",
     "Potulski",
     "Posch",
     "da Costa",
     "Mwene",
     "Lee Jae-Sung",
     "Sano",
     "Amiri",
     "Caci",
     "Becker",
     "Tietz"
    ]
   },
   {
    "ad": "Paderborn",
    "dizilis": "3-5-2",
    "oyuncular": [
     "Noll",
     "Hansen",
     "Scheller",
     "ter Horst",
     "Obermair",
     "Vidović",
     "Castañeda",
     "Ulrich",
     "Curda",
     "Tigges",
     "Marino"
    ]
   },
   {
    "ad": "RB Leipzig",
    "dizilis": "4-5-1",
    "oyuncular": [
     "Nyland",
     "Finkgräfe",
     "Raum",
     "Orbán",
     "Henrichs",
     "Nusa",
     "Banzuzi",
     "El Aynaoui",
     "Reitz",
     "Maksimović",
     "Gomis"
    ]
   },
   {
    "ad": "Schalke 04",
    "dizilis": "3-4-2-1",
    "oyuncular": [
     "Karius",
     "Kuruçay",
     "Katić",
     "Becker",
     "Grüger",
     "Tanaka",
     "Ndiaye",
     "Dina Ebimbe",
     "Aouchiche",
     "Adamu",
     "Lasme"
    ]
   },
   {
    "ad": "Stuttgart",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Seimen",
     "Mittelstädt",
     "Hendriks",
     "Jeltsch",
     "Assignon",
     "Karazor",
     "Undav",
     "Führich",
     "Pejčinović",
     "Leweling",
     "Demirović"
    ]
   },
   {
    "ad": "Union Berlin",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Rønnow",
     "Rothe",
     "Querfeld",
     "Bosch",
     "Haberer",
     "Khedira",
     "Schäfer",
     "Burcu",
     "Aebischer",
     "Jeong Woo-yeong",
     "Skarke"
    ]
   },
   {
    "ad": "Werder Bremen",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Hein",
     "Deman",
     "Friedl",
     "Pieper",
     "Arthur",
     "Regeer",
     "Reis",
     "Grüll",
     "Chuky",
     "Weiser",
     "Füllkrug"
    ]
   }
  ]
 },
 {
  "id": "ligue-1",
  "ad": "Ligue 1",
  "ulke": "Fransa",
  "kaynak": "starting11.com 11. hafta, Kasım 2026",
  "takimlar": [
   {
    "ad": "Angers",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "A. Lopes",
     "Kalulu",
     "Rao-Lisoa",
     "Camara",
     "Arcus",
     "Belkebla",
     "Belkhdim",
     "Sbaï",
     "Boomen",
     "Allevinah",
     "Peter"
    ]
   },
   {
    "ad": "Auxerre",
    "dizilis": "4-3-3",
    "oyuncular": [
     "Nardi",
     "Siwe",
     "Tuanzebe",
     "Diomandé",
     "Senaya",
     "Oppegård",
     "Ekwah",
     "Ahamada",
     "Zossou",
     "Archer",
     "Faivre"
    ]
   },
   {
    "ad": "Brest",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Selvik",
     "Locko",
     "Lloris",
     "Tousart",
     "Lala",
     "Magnetti",
     "Chotard",
     "Baldé",
     "Doumbia",
     "Edjouma",
     "Ajorque"
    ]
   },
   {
    "ad": "Le Havre",
    "dizilis": "3-4-2-1",
    "oyuncular": [
     "Bodart",
     "Touba",
     "Vinette",
     "Sasso",
     "Mizuta",
     "Mwanga",
     "Ebonog",
     "Ouziad",
     "Samatta",
     "Fofana",
     "Maja"
    ]
   },
   {
    "ad": "Le Mans",
    "dizilis": "3-1-4-2",
    "oyuncular": [
     "Kocik",
     "Voyer",
     "Yohou",
     "Lauray",
     "Bretelle",
     "Calodat",
     "Vercruysse",
     "D. Traoré",
     "Buadés",
     "Guèye",
     "Mafouta"
    ]
   },
   {
    "ad": "Lens",
    "dizilis": "3-4-2-1",
    "oyuncular": [
     "Risser",
     "Todibo",
     "Baidoo",
     "Gradit",
     "Udol",
     "Haidara",
     "Titraoui",
     "Abdulhamid",
     "Sotoca",
     "Thauvin",
     "Hazard"
    ]
   },
   {
    "ad": "Lille",
    "dizilis": "4-3-3",
    "oyuncular": [
     "Özer",
     "Verdonk",
     "Alexsandro",
     "Nianzou",
     "Ngoy",
     "André",
     "Bentaleb",
     "Mukau",
     "Diaoune",
     "Haraldsson",
     "Mbappé"
    ]
   },
   {
    "ad": "Lorient",
    "dizilis": "3-4-2-1",
    "oyuncular": [
     "Mvogo",
     "Georgen",
     "Talbi",
     "Adjei",
     "Kouassi",
     "Avom",
     "Cadiou",
     "Sylla",
     "Bernardeau",
     "Makengo",
     "Tosin"
    ]
   },
   {
    "ad": "Lyon",
    "dizilis": "4-3-3",
    "oyuncular": [
     "Greif",
     "Tagliafico",
     "Niakhaté",
     "Kluivert",
     "Athekame",
     "Tolisso",
     "Tessmann",
     "Nartey",
     "Nakamura",
     "Merah",
     "Boudache"
    ]
   },
   {
    "ad": "Marseille",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "de Lange",
     "Garcia",
     "Aguerd",
     "Egan-Riley",
     "Weah",
     "Højbjerg",
     "Nnadi",
     "Paixão",
     "Abdelli",
     "Harit",
     "Gouiri"
    ]
   },
   {
    "ad": "Monaco",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Hrádecký",
     "Nazinho",
     "Dier",
     "S. Sané",
     "Vanderson",
     "Camara",
     "Zakaria",
     "Detourbet",
     "Cabral",
     "Diop",
     "Abline"
    ]
   },
   {
    "ad": "Nice",
    "dizilis": "3-4-2-1",
    "oyuncular": [
     "Diouf",
     "Koutoune",
     "Ndayishimiye",
     "Seidu",
     "Nkounkou",
     "Boudaoui",
     "Coulibaly",
     "Clauss",
     "Amoura",
     "Diop",
     "Wahi"
    ]
   },
   {
    "ad": "Paris FC",
    "dizilis": "3-4-2-1",
    "oyuncular": [
     "Trapp",
     "Otávio",
     "Coppola",
     "Traoré",
     "Simon",
     "Lees-Melou",
     "Lopez",
     "Matondo",
     "Pagis",
     "Kebbal",
     "Sinayoko"
    ]
   },
   {
    "ad": "Paris Saint-Germain",
    "dizilis": "4-3-3",
    "oyuncular": [
     "Safonov",
     "Hernández",
     "Pacho",
     "Zabarnyi",
     "Zaïre-Emery",
     "Fabián Ruiz",
     "Vitinha",
     "Mayulu",
     "Godts",
     "Ferran",
     "Doué"
    ]
   },
   {
    "ad": "Rennes",
    "dizilis": "3-5-2",
    "oyuncular": [
     "Samba",
     "G. Oliveira",
     "Cresswell",
     "Ait Boudlal",
     "Nagida",
     "Camara",
     "Rongier",
     "Thomasson",
     "Reynolds",
     "Mayenda",
     "Dia"
    ]
   },
   {
    "ad": "Strasbourg",
    "dizilis": "4-3-3",
    "oyuncular": [
     "Jörgensen",
     "Antwi",
     "A. Coulibaly",
     "Doukouré",
     "Høgsberg",
     "Diop",
     "El Mourabet",
     "Essugo",
     "Godo",
     "Harder",
     "Yassine"
    ]
   },
   {
    "ad": "Toulouse",
    "dizilis": "4-4-2",
    "oyuncular": [
     "Restes",
     "Tapé",
     "Nicolaisen",
     "McKenzie",
     "Diallo",
     "Oppong",
     "Sigur",
     "Cásseres",
     "Jørgensen",
     "Tengstedt",
     "Hidalgo"
    ]
   },
   {
    "ad": "Troyes",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Konaté",
     "Boura",
     "Donkor",
     "Monfray",
     "Maronnier",
     "Diop",
     "Mille",
     "Diawara",
     "Karim",
     "Ifnaoui",
     "Nkada"
    ]
   }
  ]
 },
 {
  "id": "super-lig",
  "ad": "Süper Lig",
  "ulke": "Türkiye",
  "kaynak": "starting11.com 13. hafta, Kasım 2026",
  "takimlar": [
   {
    "ad": "Alanyaspor",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Paulo Victor",
     "Özdemir",
     "Aliti",
     "Nuno Lima",
     "Hadërgjonaj",
     "Maestro",
     "Makouta",
     "Ruan",
     "Hagi",
     "Kaya",
     "Hwang Ui-Jo"
    ]
   },
   {
    "ad": "Amed SK",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Lafont",
     "Meraş",
     "Bates",
     "Yeşil",
     "Krasniqi",
     "Soyalp",
     "Raveloson",
     "Yira Sor",
     "Sabia",
     "Lutin",
     "Orban"
    ]
   },
   {
    "ad": "Başakşehir",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Dilmen",
     "Kharebashvili",
     "Opoku",
     "Onur Bulut",
     "Karbownik",
     "Kałuziński",
     "Kemen",
     "Brnić",
     "Shomurodov",
     "Skov Olsen",
     "Selke"
    ]
   },
   {
    "ad": "Beşiktaş",
    "dizilis": "4-1-4-1",
    "oyuncular": [
     "Nübel",
     "Rıdvan",
     "Djaló",
     "Emirhan",
     "Murillo",
     "Salih",
     "Trossard",
     "Ndidi",
     "Olaitan",
     "Poku",
     "Vlahović"
    ]
   },
   {
    "ad": "Çaykur Rizespor",
    "dizilis": "4-1-4-1",
    "oyuncular": [
     "Görgen",
     "Ariss",
     "Bakayoko",
     "Mocsi",
     "Pala",
     "Antalyalı",
     "Ahmet Kutucu",
     "Laçi",
     "Olawoyin",
     "Awokoya-Mebude",
     "Sowe"
    ]
   },
   {
    "ad": "Çorum FK",
    "dizilis": "4-1-4-1",
    "oyuncular": [
     "Erentürk",
     "Borza",
     "Smolčić",
     "Söyüncü",
     "Saatçı",
     "Ramadani",
     "Kyziridis",
     "Diomandé",
     "Karlsbakk",
     "Sazdağı",
     "Ramírez"
    ]
   },
   {
    "ad": "Erzurumspor",
    "dizilis": "4-1-4-1",
    "oyuncular": [
     "Taşkıran",
     "Giorbelidze",
     "Mujakić",
     "Gerxhaliu",
     "Ovacıklı",
     "Baiye",
     "Kerk",
     "Fettahoğlu",
     "Owusu",
     "Yumlu",
     "Cardoso"
    ]
   },
   {
    "ad": "Eyüpspor",
    "dizilis": "4-1-4-1",
    "oyuncular": [
     "Bilgin",
     "Y. Demir",
     "Jules",
     "El Yamiq",
     "Sadia",
     "İlter",
     "Akman",
     "Raux Yao",
     "D. Costa",
     "M. Demir",
     "Boutobba"
    ]
   },
   {
    "ad": "Fenerbahçe",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Ederson",
     "Levent",
     "Oppong",
     "Škriniar",
     "Semedo",
     "Guendouzi",
     "İsmail",
     "Oğuz",
     "İrfan Can",
     "Greenwood",
     "Lukaku"
    ]
   },
   {
    "ad": "Galatasaray",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Uğurcan",
     "Eren",
     "Abdülkerim",
     "Singo",
     "Sánchez",
     "Sara",
     "Torreira",
     "Barış Alper",
     "Batrakov",
     "Yunus",
     "Deniz Gül"
    ]
   },
   {
    "ad": "Gaziantep FK",
    "dizilis": "4-1-4-1",
    "oyuncular": [
     "Tobiasz",
     "Meleke",
     "Sarıkaya",
     "Arda Kızıldağ",
     "Abena",
     "Camara",
     "Kozłowski",
     "Maxim",
     "Gidado",
     "Sorescu",
     "Halil"
    ]
   },
   {
    "ad": "Gençlerbirliği",
    "dizilis": "4-1-4-1",
    "oyuncular": [
     "Eğribayat",
     "Aydar",
     "Rafael Luís",
     "Çelik",
     "Gouveia",
     "Diabaté",
     "Ülgün",
     "Tongya",
     "Niasse",
     "Traoré",
     "P. Mendes"
    ]
   },
   {
    "ad": "Göztepe",
    "dizilis": "3-4-1-2",
    "oyuncular": [
     "Özçimen",
     "Bokele",
     "Sonko-Sundberg",
     "Altıkardeş",
     "Akonnor",
     "Dismas",
     "Rhaldney",
     "Kurtulan",
     "Antunes",
     "Juan",
     "André Henrique"
    ]
   },
   {
    "ad": "Kasımpaşa",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Gianniotis",
     "Jessen",
     "Ilie",
     "Arous",
     "Winck",
     "Demirbay",
     "Baldursson",
     "Kol",
     "Hajradinović",
     "Rak-Sakyi",
     "Benedyczak"
    ]
   },
   {
    "ad": "Kocaelispor",
    "dizilis": "4-3-3",
    "oyuncular": [
     "Öztaşdelen",
     "Rivas",
     "Maglica",
     "Dijksteel",
     "Yıldız",
     "Sissoho",
     "Kutlu",
     "Bingöl",
     "G. Sousa",
     "Baku",
     "Agyei"
    ]
   },
   {
    "ad": "Konyaspor",
    "dizilis": "4-2-3-1",
    "oyuncular": [
     "Güngördü",
     "Masuaku",
     "Boşluk",
     "Yazğılı",
     "Oğuz",
     "İbrahimoğlu",
     "Tóth",
     "Dompé",
     "Muleka",
     "Deniz Türüç",
     "Enis Destan"
    ]
   },
   {
    "ad": "Samsunspor",
    "dizilis": "4-3-3",
    "oyuncular": [
     "Bayazıt",
     "Tómasson",
     "Drapiński",
     "Erakovićs",
     "Mendes",
     "Øhlenschläger",
     "Watt",
     "Sekongo",
     "A. Sousa",
     "Bayo",
     "Coulibaly"
    ]
   },
   {
    "ad": "Trabzonspor",
    "dizilis": "4-3-3",
    "oyuncular": [
     "Onana",
     "Eskihellaç",
     "Cenk",
     "Nwaiwu",
     "Pina",
     "Kabasakal",
     "Fabinho",
     "Ozan",
     "Saviolo",
     "Onuachu",
     "Salah"
    ]
   }
  ]
 }
];
