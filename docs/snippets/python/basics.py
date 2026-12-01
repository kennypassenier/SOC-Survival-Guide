#region py-repl
# Start de interactieve shell (REPL) vanuit BASH met: python3
# Verlaten met: exit()
my_integer = 1
my_integer * 10          # vermenigvuldigen
my_integer + my_integer  # optellen
my_integer ** 3          # macht
my_integer = my_integer * 10
type(my_integer)         # <class 'int'>
my_integer = 1.234
type(my_integer)         # <class 'float'>: het type volgt de waarde
my_integer == 1          # False
#endregion py-repl

#region py-strings
my_string = "Happy Puppy"
my_string[0]             # 'H': de index begint bij 0
my_string[10]            # laatste teken
len(my_string)           # 11
my_string[0:5]           # 'Happy': start 0, stop 5 (niet inbegrepen)
my_string[6:11]          # 'Puppy'

new_string = "I am a happy sailor."
new_string.find("sailor")  # 13: positie waar het woord begint
new_string[13:19]          # 'sailor'

# Concatenatie: + plakt strings aan elkaar
"1" + "2" + "3"          # '123', geen 6

# Vergelijken is hoofdlettergevoelig
"Pepper" == "pepper"                  # False
"Pepper".lower() == "pepper".lower()  # True
#endregion py-strings

#region py-lists
my_list = ["cat", "dog", "cow", "pig", "bunny", "horse"]
my_list[0]
len(my_list)

for animal in my_list:
    print(animal)

car_makers = ["Ford", "Chevy", "BMW", "Volkswagen", "KIA", "Volvo"]
for car_maker in car_makers:
    if car_maker == "BMW":
        print("Better make way!")
    else:
        print("Here comes a " + car_maker)
#endregion py-lists

#region py-names
# names.py: zoek een naam in names.txt en voeg hem eventueel toe
names = []
with open('names.txt', 'r') as file:
    for line in file:
        line = line.strip()       # regeleinde verwijderen
        names.append(line)

name_requested = input("What name can I find for you: ")

for name in names:
    if name.lower() == name_requested.lower():
        print("I found " + name + ".")
        exit()

print("Sadly I did not find " + name_requested + ".")

add_name = input("Would you like to add " + name_requested + " to the list of names? (Y/N)")

if add_name.lower() == "y":
    names.append(name_requested)
    print(name_requested + " has been added to my list")
    print(names)
else:
    print("Ok. I will not add " + name_requested + ".")
    exit()

# Toevoegen aan het bestand ("a" = append), zodat de naam bewaard blijft
with open("names.txt", "a") as file:
    file.write(name_requested + "\n")
#endregion py-names

#region py-function
def capitalize(text):
    """Returns a word in all caps"""
    text = text.upper()
    return text

string = "rubber ducky"
print(capitalize(string))
print(capitalize("jimmy"))
print(capitalize("abc123"))
#endregion py-function

#region py-comments
"""
Dit is commentaar
over meerdere regels
"""

# Dit is commentaar op één regel
#endregion py-comments
