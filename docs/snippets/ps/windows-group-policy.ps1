#region gpo-gpupdate
# Forceer het direct opnieuw toepassen van alle Computer- en User-policies
gpupdate /force
#endregion gpo-gpupdate

#region gpo-gpresult
# Genereer een volledig gedetailleerd RSoP-rapport in de console (inclusief Administrative Templates)
gpresult /Z
#endregion gpo-gpresult

#region gpo-import-module-new-adorganizationalunit-a
# Voeg gebruiker 'student' toe aan Domain Admins en verifieer
Add-ADGroupMember -Identity "Domain Admins" -Members "student"
Get-ADGroupMember -Identity "Domain Admins"

# Maak een hoofd-OU en een geneste sub-OU aan voor gelaagde GPO-toepassing
New-ADOrganizationalUnit -Name "Company" -Path "DC=company,DC=example"
New-ADOrganizationalUnit -Name "Engineering" -Path "OU=Company,DC=company,DC=example"
#endregion gpo-import-module-new-adorganizationalunit-a

#region scenario-1-stap-1
# Pas de lokale policy direct toe zonder te wachten op de verversingscyclus
gpupdate /force
#endregion scenario-1-stap-1

#region scenario-2-stap-1
# Bouw een OU-hiërarchie met een geneste OU voor gelaagde GPO-toepassing
New-ADOrganizationalUnit -Name "Company" -Path "DC=company,DC=example"
New-ADOrganizationalUnit -Name "Engineering" -Path "OU=Company,DC=company,DC=example"
#endregion scenario-2-stap-1

#region gpo-lab-local
# Deel 1: lokale policy meteen toepassen
gpupdate /force

# Testen in een nieuw (verhoogd) venster: beide worden geblokkeerd
regedit
control
#endregion gpo-lab-local

#region gpo-lab-domain
# Deel 2: de lab-server promoveren met het meegeleverde script
cd C:\Users\student\Desktop
Import-Module .\Install-AD.ps1
Invoke-ADInstaller -DomainName company.example

# Na de herstart: student toevoegen aan Domain Admins en controleren (daarna afmelden en opnieuw aanmelden)
Add-ADGroupMember -Identity "Domain Admins" -Members "student"
Get-ADGroupMember -Identity "Domain Admins"

# Na het wijzigen van de Default Domain Policy: toepassen en het RSoP-rapport bekijken
gpupdate /force
gpresult /Z

# Deel 3: OU-structuur voor gelaagde GPO's
New-ADOrganizationalUnit -Name "Company" -Path "DC=company,DC=example"
New-ADOrganizationalUnit -Name "Engineering" -Path "OU=Company,DC=company,DC=example"
#endregion gpo-lab-domain
