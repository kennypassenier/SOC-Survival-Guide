#region script-counting
#!/bin/bash
# Toon alle bestanden en mappen met details
ls -la
# grep -v '^d' laat regels weg die met "d" beginnen: mappen beginnen in de ls-uitvoer met een d
ls -la | grep -v '^d'

# wc -l telt het aantal regels, dus het aantal bestanden
ls -la | grep -v '^d' | wc -l
# Zonder -v tel je juist de mappen
ls -la | grep '^d' | wc -l
#endregion script-counting

#region script-find-size
# Zoek bestanden (-type f) alleen in de huidige map (-maxdepth 1)
find . -maxdepth 1 -type f
# Voer voor elk gevonden bestand du -h uit (-exec ... {} \;); {} is de bestandsnaam
find . -maxdepth 1 -type f -exec du -h {} \;
# Sorteer aflopend (-r) en toon de top 5 (head -5)
find . -maxdepth 1 -type f -exec du -h {} \; | sort -r | head -5
# sort -r sorteert tekst, dus 4.0K komt boven 20K; -h vergelijkt de leesbare groottes correct
find . -maxdepth 1 -type f -exec du -h {} \; | sort -rh | head -5
# Alleen mappen in de huidige map
find . -maxdepth 1 -type d
#endregion script-find-size

#region script-loops-more
# Aftellen van 10 naar 1
for ((a=10; a>=1; a--)); do echo $a; done
# Brace expansion, oplopend en aflopend
echo {1..10}
echo {10..1}
# Brace expansion als bron van een for-lus
for a in {1..10}; do echo $a; done
# Meer patronen
echo {a..c}{1..5}
echo a{1..5}b
#endregion script-loops-more

#region script-array-index
names=('John' 'Fred' 'Sally' 'Billy' 'Charlie')
# Eerste en tweede item (de telling begint bij 0)
echo ${names[0]}
echo ${names[1]}
# Doorlopen via de index
for a in {0..4}; do echo ${names[$a]}; done
# Een item toevoegen achteraan (index 5)
names[5]='Sally'
echo ${names[@]}
#endregion script-array-index

#region script-run
# Maak een script uitvoerbaar en start het vanuit de huidige map
chmod +x script1.sh
./script1.sh
#endregion script-run

#region script-greet
#!/bin/bash
# Vraag een naam en geef die door aan een functie
greet() {
    echo "Hello $user!"
}

echo "Please enter your name:"
read user

greet "$user"
#endregion script-greet

#region script-fruits
#!/bin/bash
# Lees fruits.txt in een array, één regel per item
mapfile -t fruits < "fruits.txt"

# Lengte, eerste en laatste index
arrayLength=${#fruits[@]}
firstFruit=0
lastFruit=$((arrayLength-1))

echo "There are $arrayLength fruits in the array."
echo "The first fruit is ${fruits[$firstFruit]}."
echo "The last fruit is ${fruits[$lastFruit]}."

# Vergelijk elk item met "melons"
for fruit in ${fruits[@]}
do
    if [ $fruit != "melons" ]
    then
        echo "I love $fruit!"
    else
        echo "Yuck, $fruit."
    fi
done
#endregion script-fruits

#region script-backup
#!/bin/bash
backup="script_backups"

# Maak de back-upmap aan als hij nog niet bestaat
if [ ! -d "$backup" ]
then
    mkdir "$backup"
fi

# Lijst van .sh-bestanden; kolom 9 van ls -la is de bestandsnaam
ls -la *.sh > scripts.txt
scripts=$(cat scripts.txt | awk '{print $9}')

# Kopieer elk script naar de back-upmap
for script in ${scripts[@]}
do
    echo "Copying $script to $backup"
    cp "$script" "$backup"
done

echo "Here are the contents of $backup :"
ls -la "$backup"
#endregion script-backup

#region script-awk
# awk '{print $9}' toont alleen kolom 9 van elke regel
cat scripts.txt | awk '{print $9}'
#endregion script-awk

#region script-loops
# C-stijl for-lus die 1 tot en met 10 telt; sort -r sorteert als tekst, dus 9 staat boven 10
for ((a=1; a<=10; a++)); do echo $a; done | sort -r
# -h sorteert als getal, dus 10 staat bovenaan
for ((a=1; a<=10; a++)); do echo $a; done | sort -rh

# Brace expansion maakt een reeks aan: 1 2 3 4 5
echo {1..5}
# Combinaties: a1 a2 a3 b1 b2 b3 c1 c2 c3
echo {a..c}{1..3}

# Eenvoudige ping sweep: één ping per adres op de achtergrond (&), alleen antwoorden worden getoond.
# Vervang X.X.X door het netwerkdeel, bijvoorbeeld 192.168.1
for a in {1..254}; do (ping -c 1 X.X.X.$a | grep "bytes from" &); done
#endregion script-loops

#region script-arrays
# Maak een array
names=('John' 'Fred' 'Sally' 'Billy' 'Charlie')
# Alle items
echo ${names[@]}
# Alleen de indices (0 tot en met 4)
echo ${!names[@]}
# Het aantal items
echo ${#names[@]}
# Doorloop alle items
for name in ${names[@]}; do echo $name; done
# Vervang het item op index 2
names[2]='Tom'
# Lees een bestand regel per regel in een array (-t verwijdert de regeleinden)
mapfile -t fruits < "fruits.txt"
#endregion script-arrays

#region script-if
# -d test of het pad een map is, ! keert dat om: maak de map alleen aan als hij nog niet bestaat
if [ ! -d "$backup" ]
then
  mkdir "$backup"
fi
#endregion script-if
