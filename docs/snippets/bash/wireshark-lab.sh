#region ws-setup
# Start het geëmuleerde netwerk (Mininet) en open een terminal op host h1
clabnet
xterm h1

# In de h1-terminal: start Wireshark op de achtergrond (&)
wireshark&
#endregion ws-setup

#region ws-traffic
# Aan de mininet>-prompt: elke host pingt elke andere host
pingall

# FTP-sessie naar de fileserver (cleartext)
ftp fileserver
ls
get passwords.txt
delete passwords.txt
exit

# Telnet-sessie naar de utilserver (cleartext), twee keer voor twee streams
telnet utilserver
pwd
ls
cat servers.txt
exit

# Webverkeer: surf naar http://webserver.com en log in
firefox
#endregion ws-traffic
