#region asym-keys
# Privésleutel maken en bekijken (nooit delen)
openssl genpkey -algorithm rsa -out <naam>private.key
cat <naam>private.key
# Publieke sleutel afleiden uit de privésleutel
openssl rsa -pubout -in <naam>private.key -out <naam>public.key
# Publieke sleutel delen via de webserver
sudo cp <naam>public.key /var/www/html
#endregion asym-keys

#region asym-send
# Bericht schrijven en versleutelen met de PUBLIEKE sleutel van de ontvanger (-pubin)
echo "<bericht>" > message.txt
openssl pkeyutl -encrypt -inkey Downloads/<ontvanger>public.key -pubin -in message.txt -out message.enc
# Coderen voor transport en mailen
base64 message.enc > message.base64
cat message.base64 | mail -s "<onderwerp>" <ontvanger>
#endregion asym-send

#region asym-receive
# Als ontvanger: mail lezen, Base64 terugzetten en ontsleutelen met de eigen PRIVÉSLEUTEL
su - <ontvanger>
mail
echo "<geplakte base64>" > message.base64
base64 -d message.base64 > message.enc
openssl pkeyutl -decrypt -inkey <ontvanger>private.key -in message.enc -out message.txt
cat message.txt
# Zonder -out verschijnt de tekst meteen op het scherm
openssl pkeyutl -decrypt -inkey <ontvanger>private.key -in message.enc
#endregion asym-receive
