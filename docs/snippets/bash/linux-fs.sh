#region lfs-explore
# Naar de root en de mappen erin tonen (l vooraan = symbolische link, d = map)
cd /
ls -l
# Boomstructuur, één of meer niveaus diep (tree installeren: sudo apt install tree -y)
tree / -L 1
tree / -L 2
sudo tree /home
# Rechten in de eigen homemap
ls -l /home/<gebruiker>
#endregion lfs-explore

#region lfs-dirs
# Configuratie, variabele data en logs
ls /etc
ls /var
ls /var/log
# Programma's en hun ondersteunende bestanden
tree /usr -L 1
# Pakketten van derden, apparaten, koppelpunten, root-home, processen, opstartbestanden
ls /opt
ls /dev
ls /mnt
sudo ls /root
ls /proc
ls /boot
# Lopende processen; elk PID heeft een map in /proc
ps -e
#endregion lfs-dirs

#region lfs-logins
# Aanmeldingen en afmeldingen (leest /var/log/wtmp)
sudo last
# Wie is nu aangemeld (leest /var/run/utmp)
sudo who
# Syslog live volgen; stoppen met Ctrl+C
sudo tail -f /var/log/syslog
#endregion lfs-logins
