#region windows-update
#region wu-installed
# Installeer de module PSWindowsUpdate (-Force slaat bevestigingsvragen over)
Install-Module -Name PSWindowsUpdate -Force
#region wu-list-installed
# Toon de reeds geïnstalleerde updates
Get-WindowsUpdate -IsInstalled
#endregion wu-list-installed
#endregion wu-installed

#region wu-list-available
# Toon de beschikbare updates, elk met een KB-nummer
Get-WindowsUpdate
#endregion wu-list-available

#region wu-install
# Installeer alle beschikbare updates: -AcceptAll accepteert alles, -Install voert uit, -AutoReboot herstart zo nodig
Get-WindowsUpdate -AcceptAll -Install -AutoReboot

# Installeer één specifieke update op basis van het KB-nummer
Get-WindowsUpdate -Install -KBArticleID "KB5000000"
#endregion wu-install
#region wu-hide
# Bewaar het KB-nummer in een variabele en verberg die update zodat hij niet meer wordt aangeboden
$HideList = "KB5000000"
Get-WindowsUpdate -KBArticleID $HideList -Hide
#endregion wu-hide
#region wu-unhide
# Haal een update weer van de verborgen lijst (Show-WindowsUpdate doet hetzelfde als -Hide:$false)
Show-WindowsUpdate -KBArticleID "KB5000000"
Get-WindowsUpdate -KBArticleID "KB5000000" -Hide:$false
#endregion wu-unhide
#endregion windows-update
