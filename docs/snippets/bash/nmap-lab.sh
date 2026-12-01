#region nmap-lab
# Start het geëmuleerde netwerk; de nieuwe terminal is host h1
clabnet

# Deel 1: zonder root een TCP connect-scan (-sT), met sudo een SYN-scan (-sS)
nmap 192.168.0.1
sudo nmap 192.168.0.1

# Deel 2: host discovery op het hele subnet, daarna met de reden (ARP)
sudo nmap -sn 192.168.0.0/24
sudo nmap -sn --reason 192.168.0.0/24

# Top 100 poorten op .2 tot .100 zonder host discovery (gelijk aan -sS -Pn ... -F)
sudo nmap -Pn 192.168.0.2-100 -F

# Versie op poort 21, OS-detectie en een agressievere OS-gok
sudo nmap -sV 192.168.0.20 -p 21
sudo nmap -O 192.168.0.20
sudo nmap -O --osscan-guess 192.168.0.20

# Alle poorten, zo snel mogelijk
sudo nmap -Pn 192.168.0.20 -T5 -p-

# Een filterende host: eerst snel, daarna traag als TCP connect-scan
sudo nmap -Pn -T5 192.168.0.2 -p 22,25,1000,2099,8080,8888
nmap -Pn 192.168.0.2 -T1 -p 22,25,1000,2099,8080,8888
#endregion nmap-lab

#region nmap-options
# Scantype expliciet kiezen
nmap -sT 192.168.0.1
sudo nmap -sS 192.168.0.1

# Poortselectie: lijst van webpoorten, top 50, top 100 (-F)
nmap -p 80,443,8080,8443 192.168.0.1
nmap --top-ports 50 192.168.0.1
nmap -F 192.168.0.1
#endregion nmap-options
