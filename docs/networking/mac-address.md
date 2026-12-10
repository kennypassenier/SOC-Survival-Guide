# MAC address <Badge type="info" text="Networking" /> <Badge type="tip" text="Layer 2" />

Een **MAC-adres** (*Media Access Control*) is het adres van een netwerkkaart op layer 2. Het staat in elk [frame](/networking/frame) als bron en doel en werkt alleen binnen het **eigen LAN**: bij elke router wordt het vervangen. Het IP-adres zegt waar een host in het netwerk zit, het MAC-adres welke kaart op de kabel bedoeld wordt.

## Quick reference

| Vraag | Antwoord |
| :--- | :--- |
| Opbouw | 48 bits, geschreven als 6 bytes: `aa:bb:cc:dd:ee:ff` (Linux, Wireshark), `aa-bb-cc-dd-ee-ff` (Windows) |
| Eerste helft | **OUI**: de fabrikant, toegewezen door de IEEE |
| Tweede helft | Serienummer van de kaart, gekozen door de fabrikant |
| Broadcast | `ff:ff:ff:ff:ff:ff`: alle apparaten in het LAN |
| Multicast | Het laagste bit van de eerste byte is 1, bijvoorbeeld `01:00:5e:...` voor IPv4-multicast |
| Gekoppeld aan IP via | ARP (IPv4) of Neighbor Discovery (IPv6) |
| Is het uniek? | Bedoeld wel, maar het is te wijzigen en te spoofen |

## Bits in de eerste byte

| Bit | Naam | Waarde 0 | Waarde 1 |
| :--- | :--- | :--- | :--- |
| Laagste (bit 0) | I/G | Unicast: één ontvanger | Group: multicast of broadcast |
| Tweede (bit 1) | U/L | Universeel: door de fabrikant toegewezen | Lokaal: door software of de gebruiker ingesteld |

Een MAC met `2`, `6`, `a` of `e` als tweede hexadecimaal teken (zoals `02:...` of `da:...`) is **lokaal beheerd**. Telefoons en laptops gebruiken dat voor *randomized MAC* op wifi, en virtuele machines en containers krijgen er vaak een. Zo'n adres zegt niets over de fabrikant.

## MAC en IP naast elkaar

| | MAC-adres | IP-adres |
| :--- | :--- | :--- |
| Laag | 2 | 3 |
| Reikwijdte | Het lokale netwerk | Het hele netwerk, over routers heen |
| Verandert onderweg | Bij elke router | Niet (behalve bij NAT) |
| Toegewezen door | Fabrikant, of software | Netwerkbeheerder of DHCP |
| Gevonden met | ARP | DNS, DHCP |

## Commando's

| Doel | Linux | Windows |
| :--- | :--- | :--- |
| Eigen MAC's | `ip link` | `ipconfig /all` of `Get-NetAdapter` |
| MAC's van buren (ARP-cache) | `ip neigh` | `arp -a` of `Get-NetNeighbor` |
| MAC-adrestabel van een bridge | `bridge fdb show` | Op de switch zelf |
| MAC wijzigen (tijdelijk) | `ip link set dev eth0 address 02:00:00:00:00:01` | Via de adaptereigenschappen |
| MAC's in een capture | `tcpdump -e -n` | Wireshark: kolom *Source* en *Destination* bij laag 2, filter `eth.addr == <mac>` |
| Fabrikant opzoeken (OUI) | Via de IEEE-registry of Wireshark: *Resolve physical addresses* | Idem |

## SOC use

- **Een apparaat identificeren**: het MAC koppelt een DHCP-lease (IP) aan een fysiek of virtueel apparaat. In een incident vraag je: welk MAC had dit IP op dat moment? Zie [DHCP](/networking/dhcp-basics).
- **Spoofing**: een aanvaller kan zijn MAC aanpassen om een toegestaan apparaat na te bootsen (MAC-filtering is geen beveiliging) of om een ARP-spoof op te zetten. Zie [Switching](/networking/switching-basics).
- **Twee MAC's voor één IP**: een teken van ARP-spoofing of een IP-conflict.
- **Willekeurige MAC's**: een apparaat dat bij elk netwerk een ander MAC toont. Dat bemoeilijkt tracking op wifi en het koppelen van logs.
- **Een onbekend OUI** op een bedrijfsnetwerk (een goedkope IoT-fabrikant, een microcomputer) kan een rogue device zijn.
- **Alleen op het eigen LAN zichtbaar**: wie een capture ver van de bron neemt, ziet het MAC van de laatste router.

## Related

- [Frame](/networking/frame): de plaats van het MAC-adres in het frame.
- [Switching & L2-aanvallen](/networking/switching-basics): MAC-adrestabel, flooding en ARP-spoofing.
- [IP-adressering](/networking/ip-addressing-basics) en [DHCP](/networking/dhcp-basics).
- [Network devices](/networking/network-device-basics).

## References

- [IEEE Registration Authority, MAC addresses and OUI](https://standards.ieee.org/products-programs/regauth/): uitleg en OUI-lookup.
- [RFC 826, Address Resolution Protocol](https://www.rfc-editor.org/rfc/rfc826).
- [RFC 7042, IANA and IEEE 802 parameters](https://www.rfc-editor.org/rfc/rfc7042): opbouw van MAC-adressen, de I/G- en U/L-bits.
- [ip-link man page](https://man7.org/linux/man-pages/man8/ip-link.8.html) en [ip-neighbour man page](https://man7.org/linux/man-pages/man8/ip-neighbour.8.html).
- [arp, Microsoft Learn](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/arp).

*[ARP]: Address Resolution Protocol: koppelt een IP-adres aan een MAC address binnen het lokale netwerk
*[OUI]: Organizationally Unique Identifier: de eerste drie bytes van een MAC-adres, die de fabrikant aanduiden
