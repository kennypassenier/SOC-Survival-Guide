#region snort-run
# Sniffer-modus (standaard)
sudo snort

# Valideer het configuratiebestand (-T = test, -c = configuratiebestand)
sudo snort -T -c /etc/snort/snort.conf

# Intrusion detection-modus
sudo snort -c /etc/snort/snort.conf
#endregion snort-run

#region snort-pcap
# Analyseer een packet capture (-r = lees uit bestand)
sudo snort -c /etc/snort/snort.conf -r <bestand>.pcap

# Stille modus (-q) met alerts op de console (-A console)
sudo snort -q -A console -c /etc/snort/snort.conf -r <bestand>.pcap

# Filter de alerts op ICMP-pings
sudo snort -q -A console -c /etc/snort/snort.conf -r <bestand>.pcap | grep ICMP | grep PING

# Schrijf logs naar een map (-l) in plaats van naar de console
sudo snort -c /etc/snort/snort.conf -r <bestand>.pcap -l <map>
#endregion snort-pcap

#region snort-count
# Tel hoeveel keer een alert voorkomt in een capture
sudo snort -q -A console -c /etc/snort/snort.conf -r <bestand>.pcap | grep "<alerttekst>" | wc -l
#endregion snort-count

#region snort-rules
# Voeg eigen regels toe
sudo nano /etc/snort/rules/local.rules

# Live luisteren op een interface (-i) met uitsluitend local.rules
sudo snort -q -A console -c /etc/snort/rules/local.rules -i <interface>

# Testverkeer genereren richting de HTTP-server
wget http://<ip>
#endregion snort-rules

#region snort-test-traffic
# Naam van de interface opzoeken voor -i
ip a

# ICMP: vier pings
ping -c 4 <ip>

# FTP: verbinden en bij de gebruikersnaam afbreken met Ctrl+C
ftp <ip>

# MySQL: verbinden en afsluiten met exit
mysql -h <ip>
#endregion snort-test-traffic

#region snort-u2spewfoo
# Lees Snort-logs in unified2-formaat uit
sudo u2spewfoo snort.log
#endregion snort-u2spewfoo
