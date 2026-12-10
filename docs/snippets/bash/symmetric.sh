#region sym-mail
# Stuur de inhoud van een bestand via een pipe als e-mail; -s zet het onderwerp, bob is de ontvanger
cat keyforbob.send | mail -s "For Bob" bob

# Open de lokale mailbox van de huidige gebruiker
mail
#endregion sym-mail

#region sym-lab-step1
# Genereer de gedeelde sleutel
openssl genpkey -algorithm rsa -out keyforbob.key
# Codeer de binaire sleutel naar Base64-tekst zodat hij als mail kan worden verstuurd
base64 keyforbob.key > keyforbob.send
# Verstuur de tekst naar bob
cat keyforbob.send | mail -s "For Bob" bob
#endregion sym-lab-step1

#region sym-lab-step2
# Wissel naar het account van bob en open zijn mailbox
su - bob
mail
#endregion sym-lab-step2

#region sym-lab-step2-decode
# Plak de Base64-tekst uit de mail in een bestand
echo "<GEPLAKTE_BASE64_SLEUTEL>" > keyforbob.base64
# Decodeer terug naar het oorspronkelijke sleutelbestand; -d = decode
base64 -d keyforbob.base64 > keyfromalice.key
#endregion sym-lab-step2-decode

#region sym-lab-step3
# Schrijf het geheime bericht
echo "Be sure to drink your ovaltine!" > message.txt
# Versleutel het met de ontvangen sleutel (-encrypt, -inkey = sleutel, -in = invoer, -out = uitvoer)
openssl pkeyutl -encrypt -inkey keyfromalice.key -in message.txt -out message.enc
# Het resultaat is binair, dus eerst naar Base64 coderen voor transport
base64 message.enc > message.send
# Verstuur het naar alice en sluit de sessie van bob af
cat message.send | mail -s "Secret Message from Bob" alice
exit
#endregion sym-lab-step3

#region sym-lab-step4
# Terug als alice: open de mailbox
mail
#endregion sym-lab-step4

#region sym-lab-step4-decode
# Plak de Base64-tekst uit de mail in een bestand
echo "<GEPLAKTE_BASE64_BERICHT>" > message.base64
# Decodeer naar het binaire versleutelde bestand
base64 -d message.base64 > message.enc
# Ontsleutel met de oorspronkelijke sleutel (-decrypt) en lees het bericht
openssl pkeyutl -decrypt -inkey keyforbob.key -in message.enc -out message.txt
cat message.txt
#endregion sym-lab-step4-decode

#region sym-lab-inspect
# Bekijk de sleutel en het versleutelde bericht; message.enc is binair en dus onleesbaar
cat keyforbob.key
cat keyfromalice.key
cat message.enc
#endregion sym-lab-inspect

#region crypto-caesar
# Start het Caesar-programma; typ encrypt voor versleutelen, iets anders voor ontsleutelen
python3 caesar.py
#endregion crypto-caesar
