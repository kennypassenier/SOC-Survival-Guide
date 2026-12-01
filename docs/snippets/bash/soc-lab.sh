#region ticket-browser
# Firefox op de achtergrond starten als de snelkoppeling niet werkt
firefox &
#endregion ticket-browser

#region siem-attack
# SIEM Basics: gesimuleerde SSH-bruteforce op de labserver (duurt tot 5 minuten, eindigt met READY)
./attack.sh
#endregion siem-attack
