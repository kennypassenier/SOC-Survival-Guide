#region persist-registry
:: Persistence via de Run-sleutel (testdata uit het lab; vanuit cmd als administrator)
reg add HKLM\Software\Microsoft\Windows\CurrentVersion\Run /v TestRegRun /d "C:\Windows\System32\notepad.exe"

:: Controleren
reg query HKLM\Software\Microsoft\Windows\CurrentVersion\Run
#endregion persist-registry

#region persist-service
:: Persistence via een service die automatisch start
sc create NewService binPath="C:\windows\system32\notepad.exe" start=auto

:: Controleren
sc query NewService
#endregion persist-service

#region persist-task
:: Persistence via een dagelijkse geplande taak
schtasks /create /tn "MyTestTask" /tr "C:\windows\system32\notepad.exe" /sc daily

:: Controleren
schtasks /query /tn "MyTestTask"
#endregion persist-task
