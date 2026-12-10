#region la-egrep
# Letterlijke zoekterm, hoofdlettergevoelig
egrep "Success" vpn.log

# -i: hoofdletterongevoelig
egrep -i "success" vpn.log

# Alle .log-bestanden in de huidige map doorzoeken
egrep -i "success" *.log
#endregion la-egrep

#region la-practice
# Deel 1: naar de map met de oefenlogs
cd /home/@@user@@/Documents/Practice

# Bestandstype van één of alle bestanden (ASCII of CSV = gewone tekst)
file web.log.1
file *

# Volledig tonen, of enkel de headerregel en de eerste record
cat vpn.log.1
head -n 1 web.log.1
head -n 2 web.log.1
cat web.log.2
head -n 2 web.log.2
#endregion la-practice

#region la-profile
# Deel 2: het juiste log kiezen (head toont standaard 10 regels)
head practice.log.1
head practice.log.2

# Tijdsbereik: header met tijdzone en eerste record, daarna de laatste records
head -n 2 practice.log.2
tail practice.log.2

# Grootte: bestandsgrootte en aantal regels (inclusief header en lege regels)
ls -lah practice.log.2
wc -l practice.log.2

# Door het log bladeren met de spatiebalk
more practice.log.2
#endregion la-profile

#region la-search
# Deel 3: zoeken naar test-accounts, daarna naar het gevonden bron-IP
egrep -i "test" practice.log.2
egrep "88.76.54.33" practice.log.2
#endregion la-search

#region la-xxd
# Hexweergave: regeleinden zijn 0a (LF), 0d 0a bij Windows (CRLF)
xxd vpn.log.1
#endregion la-xxd
