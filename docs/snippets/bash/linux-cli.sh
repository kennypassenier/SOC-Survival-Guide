#region lcli-whereami
# Wie ben ik, op welk systeem, in welke map, met welke ID's
whoami
hostname
pwd
id
#endregion lcli-whereami

#region lcli-navigate
# Eén map omhoog, twee mappen omhoog
cd ..
cd ../..
# Terug naar de homemap (~ is /home/<gebruiker>)
cd ~
cd /home/<gebruiker>
# Inhoud tonen: kort, lang, met verborgen bestanden, recursief
ls
ls -l
ls -la
ls -R
#endregion lcli-navigate

#region lcli-files
# Map maken en erin gaan
mkdir labwork
cd labwork
# Drie lege bestanden en drie mappen in één keer
touch file1.txt file2.txt file3.txt
mkdir red blue green
# Tekst toevoegen (>>) en lezen
echo "This is file 1" >> file1.txt
cat file1.txt
# Het echte type van een bestand, los van de extensie
file file1.txt
# Kopiëren naar een map
cp file1.txt blue/
# Verwijderen met bevestiging (-i)
rm -i file1.txt
# Verplaatsen, hernoemen, en beide tegelijk
mv file2.txt green
mv file3.txt happypumpkin.moo
mv happypumpkin.moo red/file3.txt
#endregion lcli-files

#region lcli-bigfile
# Maak een bestand van 1 MB willekeurige, leesbare tekst
base64 /dev/urandom | head -c 1M > abigfile.txt
# Bladeren: more alleen vooruit, less ook achteruit
more abigfile.txt
less abigfile.txt
#endregion lcli-bigfile

#region lcli-search
# Zoek op naam vanaf de root; 2>/dev/null verbergt foutmeldingen
find / -name "more" 2>/dev/null
# Alle .txt-bestanden in de huidige map en submappen
find . -name "*.txt"
# Alle bestanden onder de huidige map die de tekst bevatten
grep -r "This"
#endregion lcli-search

#region lcli-parse
# Sorteren, dubbels weglaten en tellen met pipes
cat unsorted | sort
cat unsorted | sort | uniq
# wc toont regels, woorden en tekens; -w alleen woorden, -l alleen regels
cat unsorted | wc
cat unsorted | wc -w
cat unsorted | sort | uniq | wc -l
# Hoeveel bestanden en mappen zijn van een bepaalde eigenaar en groep?
ls -l | grep "<gebruiker> <groep>"
ls -l | grep "<gebruiker> <groep>" | wc -l
# Een script in de huidige map starten
./flag.sh
#endregion lcli-parse
