#region iptables
#region fw-iptables-list
# Toon de huidige regels per chain (INPUT, FORWARD, OUTPUT)
sudo iptables -L
#endregion fw-iptables-list

# -A INPUT: voeg een regel toe aan inkomend verkeer, -s: bronadres, -p tcp: protocol,
# --dport: doelpoort, -j ACCEPT: toestaan. Hier mogen twee hosts via SSH (22) binnen
sudo iptables -A INPUT -s 10.0.0.1 -p tcp --dport 22 -j ACCEPT
sudo iptables -A INPUT -s 10.0.0.2 -p tcp --dport 22 -j ACCEPT
# Eén host mag ook FTP (21)
sudo iptables -A INPUT -s 10.0.0.2 -p tcp --dport 21 -j ACCEPT
# Het hele subnet (/24) mag HTTP (80)
sudo iptables -A INPUT -s 10.0.0.0/24 -p tcp --dport 80 -j ACCEPT
# -j DROP: verwerp al het overige verkeer uit dit subnet zonder antwoord. Deze regel moet als laatste staan
sudo iptables -A INPUT -s 10.0.0.0/24 -j DROP

# -F (flush): wis alle regels, bijvoorbeeld om opnieuw te beginnen
sudo iptables -F
#endregion iptables

#region vpn
#region fw-ipsec-status
# Toon de IPsec Phase 1- en Phase 2-verbindingen van strongSwan
sudo ipsec statusall
#endregion fw-ipsec-status
# Toon de actieve IPsec Security Associations in de kernel
sudo ip xfrm state

# Start een OpenVPN-client met het opgegeven configuratiebestand
sudo openvpn --config client.ovpn
#endregion vpn

#region fw-iptables-order
# Regels met hun positie tonen, om te weten waar een nieuwe regel moet komen
sudo iptables -L INPUT --line-numbers

# -I INPUT 2: regel invoegen op positie 2 in plaats van achteraan (-A), dus vóór de DROP-regels
sudo iptables -I INPUT 2 -s 10.0.0.2 -p tcp --dport 22 -j ACCEPT
#endregion fw-iptables-order

#region fw-iptables-policy
# Antwoorden op bestaande verbindingen toelaten, anders breekt een policy DROP je eigen sessie
sudo iptables -A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT

# -P: standaardpolicy van de chain; DROP weigert alles wat geen enkele regel toelaat
sudo iptables -P INPUT DROP
#endregion fw-iptables-policy
