// Il catalogo dei file di prova, come modulo JavaScript (lo usano le settimane 2 e 3).
// Gli stessi dati sono in catalogo.json, che dalla settimana 5 caricherai con fetch.
// I primi sei sono gli specimen pubblici dell'edizione degli «Scartafacci» (testo oscurato);
// l'ultimo è il file didattico esempio.xml, con un testo inventato.
export const CATALOGO = [
  {
    "id": "AuIn1",
    "file": "AuIn1.public.xml",
    "titolo": "Un triste canto, un dolce e triste canto",
    "incipit": "Un triste canto, un dolce e triste canto",
    "explicit": "O selve, o fonti, o torrenti scroscianti",
    "data": "fra il 1930 e il 1932",
    "collocazione": "Busta II, fascicolo 4,1",
    "versi": 18,
    "luoghi": 6,
    "fasi": [
      {
        "id": "txt-c",
        "sigla": "Tc"
      },
      {
        "id": "txt-1",
        "sigla": "tb0"
      },
      {
        "id": "txt-2",
        "sigla": "tb1"
      },
      {
        "id": "txt-3",
        "sigla": "T1"
      },
      {
        "id": "txt-4",
        "sigla": "T2"
      },
      {
        "id": "txt-5",
        "sigla": "T3"
      }
    ],
    "interventi": {
      "add": 3,
      "del": 4
    },
    "mani": {
      "pen1": 7,
      "pen2": 2
    },
    "didattico": false
  },
  {
    "id": "AuIn2",
    "file": "AuIn2.public.xml",
    "titolo": "Amore",
    "incipit": "Dopo tanto frastuono",
    "explicit": "E lo stridulo lamento della civetta.",
    "data": "28 gennaio 1931",
    "collocazione": "Busta II, fascicolo 4,2",
    "versi": 18,
    "luoghi": 6,
    "fasi": [
      {
        "id": "txt-c",
        "sigla": "Tc"
      },
      {
        "id": "txt-1",
        "sigla": "tb0"
      },
      {
        "id": "txt-2",
        "sigla": "tb1"
      },
      {
        "id": "txt-3",
        "sigla": "T1"
      },
      {
        "id": "txt-4",
        "sigla": "T2"
      }
    ],
    "interventi": {
      "add": 5,
      "del": 4
    },
    "mani": {
      "pen2": 3,
      "pen1": 6
    },
    "didattico": false
  },
  {
    "id": "AuIn2_2",
    "file": "AuIn2_2.public.xml",
    "titolo": "Questo triste crepuscolo",
    "incipit": "Questo triste crepuscolo",
    "explicit": "Porta il profumo dei fiori selvatici.",
    "data": "28 gennaio 1931",
    "collocazione": "Busta II, fascicolo 4,2",
    "versi": 48,
    "luoghi": 23,
    "fasi": [
      {
        "id": "txt-c",
        "sigla": "Tc"
      },
      {
        "id": "txt-1",
        "sigla": "tb0"
      },
      {
        "id": "txt-2",
        "sigla": "T1"
      }
    ],
    "interventi": {
      "add": 3,
      "del": 4
    },
    "mani": {
      "pen2": 5,
      "pen1": 2
    },
    "didattico": false
  },
  {
    "id": "AuIn3",
    "file": "AuIn3.public.xml",
    "titolo": "A una ballerina di tango",
    "incipit": "Tu sei una bottiglia dal collo lungo",
    "explicit": "Solitaria nel cielo",
    "data": "1931",
    "collocazione": "Busta II, fascicolo 4,3",
    "versi": 20,
    "luoghi": 5,
    "fasi": [
      {
        "id": "txt-c",
        "sigla": "Tc"
      },
      {
        "id": "txt-1",
        "sigla": "tb0"
      },
      {
        "id": "txt-2",
        "sigla": "tb1"
      },
      {
        "id": "txt-3",
        "sigla": "T1"
      }
    ],
    "interventi": {
      "add": 7,
      "del": 5
    },
    "mani": {
      "pen1": 10,
      "pen2": 1
    },
    "didattico": false
  },
  {
    "id": "AuIn4",
    "file": "AuIn4.public.xml",
    "titolo": "Il ritorno",
    "incipit": "Quando eccheggia il richiamo del corno",
    "explicit": "Ed i primi sommessi mormorii…",
    "data": "18 Ottobre 1931",
    "collocazione": "Busta II, fascicolo 4,4",
    "versi": 9,
    "luoghi": 7,
    "fasi": [
      {
        "id": "txt-c",
        "sigla": "Tc"
      },
      {
        "id": "txt-1",
        "sigla": "tb0"
      },
      {
        "id": "txt-2",
        "sigla": "tb1"
      },
      {
        "id": "txt-3",
        "sigla": "T1"
      }
    ],
    "interventi": {
      "add": 4,
      "del": 3
    },
    "mani": {
      "pen2": 1,
      "pen1": 6
    },
    "didattico": false
  },
  {
    "id": "AuIn5",
    "file": "AuIn5.public.xml",
    "titolo": "A una nuvola",
    "incipit": "Nuvola d’oro",
    "explicit": "Quanto tu, bella nube, di colore.",
    "data": "5 aprile 1932",
    "collocazione": "Busta II, fascicolo 4,5",
    "versi": 28,
    "luoghi": 18,
    "fasi": [
      {
        "id": "txt-c",
        "sigla": "Tc"
      },
      {
        "id": "txt-1",
        "sigla": "tb0"
      },
      {
        "id": "txt-2",
        "sigla": "tb1"
      },
      {
        "id": "txt-3",
        "sigla": "T1"
      },
      {
        "id": "txt-4",
        "sigla": "T2"
      },
      {
        "id": "txt-5",
        "sigla": "T5"
      }
    ],
    "interventi": {
      "add": 29,
      "del": 33
    },
    "mani": {},
    "didattico": false
  },
  {
    "id": "Esempio1",
    "file": "esempio.xml",
    "titolo": "Novembre",
    "incipit": "La nebbia scende lenta sui fossati",
    "explicit": "e di una mano che non scrive più.",
    "data": "14 novembre 1932",
    "collocazione": "Busta 0, fascicolo 1",
    "versi": 12,
    "luoghi": 7,
    "fasi": [
      {
        "id": "txt-c",
        "sigla": "Tc"
      },
      {
        "id": "txt-1",
        "sigla": "Tb0"
      },
      {
        "id": "txt-2",
        "sigla": "Tb1"
      },
      {
        "id": "txt-3",
        "sigla": "T1"
      }
    ],
    "interventi": {
      "add": 6,
      "del": 5
    },
    "mani": {
      "pen2": 6,
      "pen1": 6
    },
    "didattico": true
  }
];
