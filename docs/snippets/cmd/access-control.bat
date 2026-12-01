#region icacls
:: Toon de ACL (alle ACE's) van een specifieke map
icacls Hall_of_Justice

:: Toon recursief alle ACL's van alle onderliggende submappen en bestanden
icacls Hall_of_Justice /t

:: Geef groep 'Leaders' Modify-rechten met overerving op submappen en bestanden
icacls C:\Leadership /grant "Leaders:(OI)(CI)M"

:: Schakel overerving uit met behoud van rechten en verwijder BUILTIN\Users
icacls C:\Leadership /inheritance:d
icacls C:\Leadership /remove "BUILTIN\Users"
#endregion icacls

#region ac-lab
:: Toon alle mappen en bestanden onder een map
tree Hall_of_Justice /F
tree Hall_of_Doom /F

:: Bekijk de ACL van een map, recursief, en van een submap
icacls Hall_of_Justice
icacls Hall_of_Justice /t
icacls Hall_of_Justice\Leadership

:: Toon de leden van de lokale groep Leaders
net localgroup Leaders

:: Na het verplaatsen naar C:\ opnieuw controleren
icacls C:\Leadership
#endregion ac-lab
