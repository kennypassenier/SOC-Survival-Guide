#region defender
#region defender-lab
# Scan één specifieke map: -ScanType CustomScan combineert met -ScanPath (vereist een verhoogde sessie)
Start-MpScan -ScanPath C:\Evil\ -ScanType CustomScan
#endregion defender-lab

# Werk eerst de virusdefinities bij
Update-MpSignature
# QuickScan controleert alleen de plekken waar malware vaak zit; FullScan scant alles
Start-MpScan -ScanType QuickScan

#region defender-status
# Is real-time protection aan en hoe recent zijn de signatures?
Get-MpComputerStatus | Select-Object RealTimeProtectionEnabled, AntivirusSignatureLastUpdated
# Toon de uitgesloten mappen; onverwachte uitsluitingen zijn verdacht
(Get-MpPreference).ExclusionPath
#endregion defender-status
# Verwijder een uitsluiting
Remove-MpPreference -ExclusionPath "C:\Evil"
#region defender-detections
# Toon de detectiegeschiedenis
Get-MpThreatDetection
#endregion defender-detections
#endregion defender
