import type { LabStep } from './wizard-types'

// Bron: de cursus "Netwerken met Linux", stap 1b (De reis van een pakket). Een ping van h1 naar h4 in 30 stappen.
export const labSteps: LabStep[] = [
    {
        "id": 1,
        "title": "h1 maakt de L3-header",
        "text": "10.20.0.14 ligt buiten 10.10.0.0/24: het pakket moet naar de default gateway 10.10.0.1.",
        "caption": "h1 heeft het pakket klaar en weet dat het naar 10.10.0.1 moet. De zes tabellen zijn nog leeg, op de routing table van r1 na.",
        "active": [
            "h1"
        ],
        "ignores": [],
        "frames": [],
        "notes": [
            {
                "device": "h1",
                "lines": [
                    "L3 + data",
                    ".11 → .14",
                    "naar de gateway"
                ],
                "tone": "hold"
            }
        ],
        "ops": []
    },
    {
        "id": 2,
        "title": "h1 kent het MAC-adres van de gateway niet",
        "text": "Het pakket wacht. h1 stuurt een ARP-request als broadcast het netwerk in.",
        "caption": "Nog niets is geleerd. De ARP-request is onderweg naar sw1.",
        "active": [
            "h1"
        ],
        "ignores": [],
        "frames": [
            {
                "seg": "AX",
                "dir": 1,
                "ghost": false,
                "lines": [
                    "ARP-request",
                    "aaaa → iedereen",
                    "wie heeft 10.10.0.1?"
                ]
            }
        ],
        "notes": [
            {
                "device": "h1",
                "lines": [
                    "data wacht",
                    "geen MAC voor",
                    "10.10.0.1"
                ],
                "tone": "hold"
            }
        ],
        "ops": []
    },
    {
        "id": 3,
        "title": "sw1 leert poort sw1-h1 en flood de broadcast",
        "text": "Bron-MAC aaaa hoort bij poort sw1-h1. Een broadcast gaat naar alle andere poorten: flooding.",
        "caption": "sw1 kent nu één regel: poort sw1-h1 is aaaa.",
        "active": [
            "sw1"
        ],
        "ignores": [],
        "frames": [
            {
                "seg": "AX",
                "dir": 1,
                "ghost": true,
                "lines": []
            },
            {
                "seg": "BX",
                "dir": -1,
                "ghost": false,
                "lines": [
                    "ARP-request",
                    "kopie naar poort sw1-h2"
                ]
            },
            {
                "seg": "XR",
                "dir": 1,
                "ghost": false,
                "lines": [
                    "ARP-request",
                    "kopie naar poort sw1-r1"
                ]
            }
        ],
        "notes": [],
        "ops": [
            {
                "table": "sw1_mac",
                "row": [
                    "sw1-h1",
                    "aaaa"
                ],
                "kind": "new"
            }
        ]
    },
    {
        "id": 4,
        "title": "h2 negeert de request",
        "text": "Het IP-adres in de vraag is niet van h2: hij gooit de frame weg en leert niets.",
        "caption": "Er verandert niets in de tabellen: h2 heeft geen ARP-tabel om bij te werken.",
        "active": [],
        "ignores": [
            "h2"
        ],
        "frames": [],
        "notes": [
            {
                "device": "h2",
                "lines": [
                    "niet voor mij:",
                    "weggegooid"
                ],
                "tone": "ignore"
            }
        ],
        "ops": []
    },
    {
        "id": 5,
        "title": "r1 neemt de request aan en leert h1",
        "text": "De vraag gaat over het eigen IP-adres 10.10.0.1. r1 onthoudt wie vraagt: .11 is aaaa.",
        "caption": "r1 kent nu het MAC-adres van h1.",
        "active": [
            "r1"
        ],
        "ignores": [],
        "frames": [
            {
                "seg": "XR",
                "dir": 1,
                "ghost": true,
                "lines": []
            }
        ],
        "notes": [
            {
                "device": "r1",
                "lines": [
                    "request voor mij",
                    "leer: .11 = aaaa"
                ],
                "tone": "info"
            }
        ],
        "ops": [
            {
                "table": "r1_arp",
                "row": [
                    "10.10.0.11",
                    "aaaa"
                ],
                "kind": "new"
            }
        ]
    },
    {
        "id": 6,
        "title": "r1 stuurt de ARP-reply",
        "text": "r1 kent het MAC-adres van de vrager, dus de reply gaat gericht (unicast) terug.",
        "caption": "De ARP-reply is onderweg naar sw1.",
        "active": [
            "r1"
        ],
        "ignores": [],
        "frames": [
            {
                "seg": "XR",
                "dir": -1,
                "ghost": false,
                "lines": [
                    "ARP-reply",
                    "ee01 → aaaa",
                    "10.10.0.1 is ee01"
                ]
            }
        ],
        "notes": [],
        "ops": []
    },
    {
        "id": 7,
        "title": "sw1 leert poort sw1-r1 en stuurt alleen naar poort sw1-h1",
        "text": "Bron ee01 hoort bij poort sw1-r1. Bestemming aaaa staat al in de tabel: alleen poort sw1-h1.",
        "caption": "sw1 kent nu twee regels: poort sw1-h1 is aaaa en poort sw1-r1 is ee01.",
        "active": [
            "sw1"
        ],
        "ignores": [],
        "frames": [
            {
                "seg": "XR",
                "dir": -1,
                "ghost": true,
                "lines": []
            },
            {
                "seg": "AX",
                "dir": -1,
                "ghost": false,
                "lines": [
                    "ARP-reply",
                    "ee01 → aaaa",
                    "10.10.0.1 is ee01"
                ]
            }
        ],
        "notes": [
            {
                "device": "h2",
                "lines": [
                    "krijgt niets"
                ],
                "tone": "ignore"
            }
        ],
        "ops": [
            {
                "table": "sw1_mac",
                "row": [
                    "sw1-r1",
                    "ee01"
                ],
                "kind": "new"
            }
        ]
    },
    {
        "id": 8,
        "title": "h1 leert het MAC-adres van de gateway",
        "text": "h1 zet 10.10.0.1 met ee01 in zijn ARP-tabel. Het wachtende pakket mag nu weg.",
        "caption": "h1 kent nu het MAC-adres van zijn gateway.",
        "active": [
            "h1"
        ],
        "ignores": [],
        "frames": [],
        "notes": [
            {
                "device": "h1",
                "lines": [
                    "data mag weg"
                ],
                "tone": "hold"
            }
        ],
        "ops": [
            {
                "table": "h1_arp",
                "row": [
                    "10.10.0.1",
                    "ee01"
                ],
                "kind": "new"
            }
        ]
    },
    {
        "id": 9,
        "title": "h1 maakt de L2-header en verstuurt het pakket",
        "text": "L2 brengt het pakket naar de eerstvolgende halte (r1), L3 blijft naar h4 wijzen.",
        "caption": "Het pakket draagt nu twee headers: L2 aaaa naar ee01 en L3 .11 naar .14.",
        "active": [
            "h1"
        ],
        "ignores": [],
        "frames": [
            {
                "seg": "AX",
                "dir": 1,
                "ghost": false,
                "lines": [
                    "Pakket",
                    "L2  aaaa → ee01",
                    "L3  .11 → .14"
                ]
            }
        ],
        "notes": [],
        "ops": [
            {
                "table": "h1_arp",
                "row": [
                    "10.10.0.1",
                    "ee01"
                ],
                "kind": "lookup"
            }
        ]
    },
    {
        "id": 10,
        "title": "sw1 kent beide MAC-adressen en stuurt naar poort sw1-r1",
        "text": "De regel van poort sw1-h1 wordt ververst. Het pakket gaat alleen naar r1.",
        "caption": "De inhoud van de tabel van sw1 blijft gelijk; alleen de leeftijd van poort sw1-h1 wordt opnieuw nul.",
        "active": [
            "sw1"
        ],
        "ignores": [],
        "frames": [
            {
                "seg": "AX",
                "dir": 1,
                "ghost": true,
                "lines": []
            },
            {
                "seg": "XR",
                "dir": 1,
                "ghost": false,
                "lines": [
                    "Pakket",
                    "L2  aaaa → ee01",
                    "L3  .11 → .14"
                ]
            }
        ],
        "notes": [
            {
                "device": "h2",
                "lines": [
                    "krijgt niets"
                ],
                "tone": "ignore"
            }
        ],
        "ops": [
            {
                "table": "sw1_mac",
                "row": [
                    "sw1-h1",
                    "aaaa"
                ],
                "kind": "refreshed"
            }
        ]
    },
    {
        "id": 11,
        "title": "r1 haalt de L2-header eraf",
        "text": "De header heeft zijn werk gedaan: hij bracht het pakket van h1 naar r1.",
        "caption": "r1 werkt nu alleen met de L3-header.",
        "active": [
            "r1"
        ],
        "ignores": [],
        "frames": [],
        "notes": [
            {
                "device": "r1",
                "lines": [
                    "L2 weg",
                    "L3 blijft:",
                    ".11 → .14"
                ],
                "tone": "info"
            }
        ],
        "ops": []
    },
    {
        "id": 12,
        "title": "r1 zoekt de bestemming op in de routing table",
        "text": "10.20.0.0/24 ligt aan r1-sw2, direct verbonden. Een ARP-regel voor .14 ontbreekt nog.",
        "caption": "r1 weet de uitgang (r1-sw2), maar nog niet het MAC-adres van h4.",
        "active": [
            "r1"
        ],
        "ignores": [],
        "frames": [],
        "notes": [
            {
                "device": "r1",
                "lines": [
                    "10.20.0.0/24 = r1-sw2",
                    "geen MAC voor .14",
                    "TTL 64 → 63"
                ],
                "tone": "info"
            }
        ],
        "ops": [
            {
                "table": "r1_route",
                "row": [
                    "r1-sw2",
                    "10.20.0.0/24",
                    "DC"
                ],
                "kind": "lookup"
            }
        ]
    },
    {
        "id": 13,
        "title": "r1 stuurt een ARP-request voor 10.20.0.14",
        "text": "Zelfde probleem als bij h1, nu aan de andere kant: r1 vraagt het MAC-adres van h4.",
        "caption": "De ARP-request is onderweg naar sw2.",
        "active": [
            "r1"
        ],
        "ignores": [],
        "frames": [
            {
                "seg": "RY",
                "dir": 1,
                "ghost": false,
                "lines": [
                    "ARP-request",
                    "ee02 → iedereen",
                    "wie heeft 10.20.0.14?"
                ]
            }
        ],
        "notes": [
            {
                "device": "r1",
                "lines": [
                    "pakket wacht",
                    "op ARP voor",
                    "10.20.0.14"
                ],
                "tone": "hold"
            }
        ],
        "ops": []
    },
    {
        "id": 14,
        "title": "sw2 leert poort sw2-r1 en flood de broadcast",
        "text": "Bron ee02 hoort bij poort sw2-r1. De broadcast gaat naar poort sw2-h4 en poort sw2-h3.",
        "caption": "sw2 kent nu één regel: poort sw2-r1 is ee02.",
        "active": [
            "sw2"
        ],
        "ignores": [],
        "frames": [
            {
                "seg": "RY",
                "dir": 1,
                "ghost": true,
                "lines": []
            },
            {
                "seg": "YC",
                "dir": 1,
                "ghost": false,
                "lines": [
                    "ARP-request",
                    "kopie naar poort sw2-h3"
                ]
            },
            {
                "seg": "YD",
                "dir": 1,
                "ghost": false,
                "lines": [
                    "ARP-request",
                    "kopie naar poort sw2-h4"
                ]
            }
        ],
        "notes": [],
        "ops": [
            {
                "table": "sw2_mac",
                "row": [
                    "sw2-r1",
                    "ee02"
                ],
                "kind": "new"
            }
        ]
    },
    {
        "id": 15,
        "title": "h3 negeert de request",
        "text": "Ook h3 is niet degene die gezocht wordt: hij gooit de frame weg.",
        "caption": "Er verandert niets in de tabellen.",
        "active": [],
        "ignores": [
            "h3"
        ],
        "frames": [],
        "notes": [
            {
                "device": "h3",
                "lines": [
                    "niet voor mij:",
                    "weggegooid"
                ],
                "tone": "ignore"
            }
        ],
        "ops": []
    },
    {
        "id": 16,
        "title": "h4 neemt de request aan en leert r1",
        "text": "De vraag is voor 10.20.0.14. h4 onthoudt wie vraagt: 10.20.0.1 is ee02.",
        "caption": "h4 kent nu het MAC-adres van r1, nog voordat er een pakket is aangekomen.",
        "active": [
            "h4"
        ],
        "ignores": [],
        "frames": [],
        "notes": [
            {
                "device": "h4",
                "lines": [
                    "request voor mij",
                    "leer: .1 = ee02"
                ],
                "tone": "info"
            }
        ],
        "ops": [
            {
                "table": "h4_arp",
                "row": [
                    "10.20.0.1",
                    "ee02"
                ],
                "kind": "new"
            }
        ]
    },
    {
        "id": 17,
        "title": "h4 stuurt de ARP-reply",
        "text": "h4 kent het MAC-adres van de vrager, dus de reply gaat gericht naar r1.",
        "caption": "De ARP-reply is onderweg naar sw2.",
        "active": [
            "h4"
        ],
        "ignores": [],
        "frames": [
            {
                "seg": "YD",
                "dir": -1,
                "ghost": false,
                "lines": [
                    "ARP-reply",
                    "dddd → ee02",
                    "10.20.0.14 is dddd"
                ]
            }
        ],
        "notes": [],
        "ops": []
    },
    {
        "id": 18,
        "title": "sw2 leert poort sw2-h4 en stuurt alleen naar poort sw2-r1",
        "text": "Bron dddd hoort bij poort sw2-h4. Bestemming ee02 staat al in de tabel: alleen poort sw2-r1.",
        "caption": "sw2 kent nu twee regels: poort sw2-r1 is ee02 en poort sw2-h4 is dddd.",
        "active": [
            "sw2"
        ],
        "ignores": [],
        "frames": [
            {
                "seg": "YD",
                "dir": -1,
                "ghost": true,
                "lines": []
            },
            {
                "seg": "RY",
                "dir": -1,
                "ghost": false,
                "lines": [
                    "ARP-reply",
                    "dddd → ee02",
                    "10.20.0.14 is dddd"
                ]
            }
        ],
        "notes": [
            {
                "device": "h3",
                "lines": [
                    "krijgt niets"
                ],
                "tone": "ignore"
            }
        ],
        "ops": [
            {
                "table": "sw2_mac",
                "row": [
                    "sw2-h4",
                    "dddd"
                ],
                "kind": "new"
            }
        ]
    },
    {
        "id": 19,
        "title": "r1 leert h4",
        "text": "r1 zet 10.20.0.14 met dddd in zijn ARP-tabel. Het wachtende pakket mag nu weg.",
        "caption": "De ARP-tabel van r1 heeft nu twee regels: h1 en h4.",
        "active": [
            "r1"
        ],
        "ignores": [],
        "frames": [],
        "notes": [
            {
                "device": "r1",
                "lines": [
                    "pakket mag weg"
                ],
                "tone": "hold"
            }
        ],
        "ops": [
            {
                "table": "r1_arp",
                "row": [
                    "10.20.0.14",
                    "dddd"
                ],
                "kind": "new"
            }
        ]
    },
    {
        "id": 20,
        "title": "r1 maakt de L2-header en verstuurt het pakket",
        "text": "Nieuwe L2-header voor de volgende halte: van ee02 naar dddd. L3 is ongewijzigd, op de TTL na.",
        "caption": "Het pakket draagt nu een nieuwe L2-header: ee02 naar dddd.",
        "active": [
            "r1"
        ],
        "ignores": [],
        "frames": [
            {
                "seg": "RY",
                "dir": 1,
                "ghost": false,
                "lines": [
                    "Pakket",
                    "L2  ee02 → dddd",
                    "L3  .11 → .14  (TTL 63)"
                ]
            }
        ],
        "notes": [],
        "ops": [
            {
                "table": "r1_arp",
                "row": [
                    "10.20.0.14",
                    "dddd"
                ],
                "kind": "lookup"
            }
        ]
    },
    {
        "id": 21,
        "title": "sw2 kent beide MAC-adressen en stuurt naar poort sw2-h4",
        "text": "De regel van poort sw2-r1 wordt ververst. Het pakket gaat alleen naar h4.",
        "caption": "De inhoud van de tabel van sw2 blijft gelijk.",
        "active": [
            "sw2"
        ],
        "ignores": [],
        "frames": [
            {
                "seg": "RY",
                "dir": 1,
                "ghost": true,
                "lines": []
            },
            {
                "seg": "YD",
                "dir": 1,
                "ghost": false,
                "lines": [
                    "Pakket",
                    "L2  ee02 → dddd",
                    "L3  .11 → .14  (TTL 63)"
                ]
            }
        ],
        "notes": [
            {
                "device": "h3",
                "lines": [
                    "krijgt niets"
                ],
                "tone": "ignore"
            }
        ],
        "ops": [
            {
                "table": "sw2_mac",
                "row": [
                    "sw2-r1",
                    "ee02"
                ],
                "kind": "refreshed"
            }
        ]
    },
    {
        "id": 22,
        "title": "h4 ontvangt het pakket",
        "text": "h4 haalt de L2-header eraf, daarna de L3-header, en verwerkt de data.",
        "caption": "De heenreis is klaar in 22 stappen. Nu moet h4 antwoorden.",
        "active": [
            "h4"
        ],
        "ignores": [],
        "frames": [],
        "notes": [
            {
                "device": "h4",
                "lines": [
                    "L2 weg, L3 weg",
                    "data uitgepakt:",
                    "ICMP echo request"
                ],
                "tone": "info"
            }
        ],
        "ops": []
    },
    {
        "id": 23,
        "title": "h4 maakt de L3-header voor het antwoord",
        "text": "Bron .14, bestemming .11. Dat is een ander netwerk, dus naar de gateway. Het MAC-adres is al bekend.",
        "caption": "h4 hoeft niets te vragen: de ARP-regel voor r1 staat er al sinds stap 16.",
        "active": [
            "h4"
        ],
        "ignores": [],
        "frames": [],
        "notes": [
            {
                "device": "h4",
                "lines": [
                    "L3 + data",
                    ".14 → .11",
                    "naar de gateway"
                ],
                "tone": "hold"
            }
        ],
        "ops": [
            {
                "table": "h4_arp",
                "row": [
                    "10.20.0.1",
                    "ee02"
                ],
                "kind": "lookup"
            }
        ]
    },
    {
        "id": 24,
        "title": "h4 maakt de L2-header en verstuurt het antwoord",
        "text": "L2 van dddd naar ee02, L3 van .14 naar .11.",
        "caption": "Het antwoord is onderweg naar sw2.",
        "active": [
            "h4"
        ],
        "ignores": [],
        "frames": [
            {
                "seg": "YD",
                "dir": -1,
                "ghost": false,
                "lines": [
                    "Antwoord",
                    "L2  dddd → ee02",
                    "L3  .14 → .11"
                ]
            }
        ],
        "notes": [],
        "ops": []
    },
    {
        "id": 25,
        "title": "sw2 kent beide MAC-adressen en stuurt naar poort sw2-r1",
        "text": "De regel van poort sw2-h4 wordt ververst. Het antwoord gaat alleen naar r1.",
        "caption": "De inhoud van de tabel van sw2 blijft gelijk.",
        "active": [
            "sw2"
        ],
        "ignores": [],
        "frames": [
            {
                "seg": "YD",
                "dir": -1,
                "ghost": true,
                "lines": []
            },
            {
                "seg": "RY",
                "dir": -1,
                "ghost": false,
                "lines": [
                    "Antwoord",
                    "L2  dddd → ee02",
                    "L3  .14 → .11"
                ]
            }
        ],
        "notes": [
            {
                "device": "h3",
                "lines": [
                    "krijgt niets"
                ],
                "tone": "ignore"
            }
        ],
        "ops": [
            {
                "table": "sw2_mac",
                "row": [
                    "sw2-h4",
                    "dddd"
                ],
                "kind": "refreshed"
            }
        ]
    },
    {
        "id": 26,
        "title": "r1 haalt de L2-header eraf",
        "text": "De header bracht het antwoord van h4 naar r1. Meer hoefde hij niet te doen.",
        "caption": "r1 werkt nu alleen met de L3-header.",
        "active": [
            "r1"
        ],
        "ignores": [],
        "frames": [],
        "notes": [
            {
                "device": "r1",
                "lines": [
                    "L2 weg",
                    "L3 blijft:",
                    ".14 → .11"
                ],
                "tone": "info"
            }
        ],
        "ops": []
    },
    {
        "id": 27,
        "title": "r1 zoekt de bestemming op in de routing table",
        "text": "10.10.0.0/24 ligt aan r1-sw1, direct verbonden. De ARP-regel voor .11 staat er al.",
        "caption": "Nu hoeft r1 niets te vragen: de heenreis heeft de ARP-tabel al gevuld.",
        "active": [
            "r1"
        ],
        "ignores": [],
        "frames": [],
        "notes": [
            {
                "device": "r1",
                "lines": [
                    "10.10.0.0/24 = r1-sw1",
                    "MAC van .11 bekend",
                    "TTL 64 → 63"
                ],
                "tone": "info"
            }
        ],
        "ops": [
            {
                "table": "r1_route",
                "row": [
                    "r1-sw1",
                    "10.10.0.0/24",
                    "DC"
                ],
                "kind": "lookup"
            },
            {
                "table": "r1_arp",
                "row": [
                    "10.10.0.11",
                    "aaaa"
                ],
                "kind": "lookup"
            }
        ]
    },
    {
        "id": 28,
        "title": "r1 maakt de L2-header en verstuurt het antwoord",
        "text": "L2 van ee01 naar aaaa, L3 van .14 naar .11 (TTL 63).",
        "caption": "Het antwoord is onderweg naar sw1.",
        "active": [
            "r1"
        ],
        "ignores": [],
        "frames": [
            {
                "seg": "XR",
                "dir": -1,
                "ghost": false,
                "lines": [
                    "Antwoord",
                    "L2  ee01 → aaaa",
                    "L3  .14 → .11  (TTL 63)"
                ]
            }
        ],
        "notes": [],
        "ops": []
    },
    {
        "id": 29,
        "title": "sw1 kent beide MAC-adressen en stuurt naar poort sw1-h1",
        "text": "De regel van poort sw1-r1 wordt ververst. Het antwoord gaat alleen naar h1.",
        "caption": "De inhoud van de tabel van sw1 blijft gelijk.",
        "active": [
            "sw1"
        ],
        "ignores": [],
        "frames": [
            {
                "seg": "XR",
                "dir": -1,
                "ghost": true,
                "lines": []
            },
            {
                "seg": "AX",
                "dir": -1,
                "ghost": false,
                "lines": [
                    "Antwoord",
                    "L2  ee01 → aaaa",
                    "L3  .14 → .11  (TTL 63)"
                ]
            }
        ],
        "notes": [
            {
                "device": "h2",
                "lines": [
                    "krijgt niets"
                ],
                "tone": "ignore"
            }
        ],
        "ops": [
            {
                "table": "sw1_mac",
                "row": [
                    "sw1-r1",
                    "ee01"
                ],
                "kind": "refreshed"
            }
        ]
    },
    {
        "id": 30,
        "title": "h1 ontvangt het antwoord",
        "text": "h1 haalt beide headers eraf en verwerkt de data. De reis is klaar: 30 stappen.",
        "caption": "Eindstand: zes tabellen met samen tien regels (acht geleerd, twee vaste routes), en een ping die klaar is.",
        "active": [
            "h1"
        ],
        "ignores": [],
        "frames": [],
        "notes": [
            {
                "device": "h1",
                "lines": [
                    "L2 weg, L3 weg",
                    "ICMP echo reply",
                    "ping meldt ttl=63"
                ],
                "tone": "info"
            }
        ],
        "ops": []
    }
]
