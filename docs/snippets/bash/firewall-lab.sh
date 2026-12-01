#region fw-lab-granular
# Deel 1: eerste, bewust omslachtige versie met aparte DROP-regels per dienst
sudo iptables -L

# SSH: alleen admin (10.0.0.1), de rest van het subnet niet
sudo iptables -A INPUT -s 10.0.0.1 -p tcp --dport 22 -j ACCEPT
sudo iptables -A INPUT -s 10.0.0.0/24 -p tcp --dport 22 -j DROP

# FTP: alleen user (10.0.0.2), de rest van het subnet niet
sudo iptables -A INPUT -s 10.0.0.2 -p tcp --dport 21 -j ACCEPT
sudo iptables -A INPUT -s 10.0.0.0/24 -p tcp --dport 21 -j DROP

# HTTP voor het hele subnet, daarna al het andere uit het subnet weigeren
sudo iptables -A INPUT -s 10.0.0.0/24 -p tcp --dport 80 -j ACCEPT
sudo iptables -A INPUT -s 10.0.0.0/24 -j DROP
sudo iptables -L
#endregion fw-lab-granular

#region fw-lab-test
# Deel 2: interfacenaam opzoeken en een test-IP toevoegen (vervang <int>, bv. ens5)
ip a
sudo ip addr add 10.10.10.10/24 dev <int>

# Simulated hosts mogen vensters openen; start Mininet en open h1 (10.0.0.1) en h2 (10.0.0.2)
xhost +
clabnet
xterm h1 h2

# In twee gewone terminals: luisterende poorten voor FTP en HTTP simuleren
sudo nc -klvp 21
sudo nc -klvp 80

# In de h1- en h2-vensters: welke poorten laat de firewall door?
nmap -sT 10.10.10.10

# Een regel achteraan toevoegen werkt niet: de DROP-regels erboven matchen eerst
sudo iptables -A INPUT -s 10.0.0.2 -p tcp --dport 22 -j ACCEPT
sudo iptables -L

# Alles wissen en de regels opnieuw in de juiste volgorde plakken
sudo iptables -F
sudo iptables -L
#endregion fw-lab-test
