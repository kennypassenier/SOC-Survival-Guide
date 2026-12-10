#region ps-ssh-check
# Is the OpenSSH client present? (Settings, Optional features, OpenSSH Client if not)
Get-Command ssh, ssh-keygen, scp
# State of the agent service
Get-Service ssh-agent
#endregion ps-ssh-check

#region ps-ssh-keygen
# Make the .ssh folder if it does not exist, then create the key pair
New-Item -ItemType Directory -Force "$HOME\.ssh" | Out-Null
ssh-keygen -t ed25519 -f "$HOME\.ssh\id_ed25519" -C "[username]@[client-hostname]"
# Two files: id_ed25519 (private) and id_ed25519.pub (public)
Get-ChildItem "$HOME\.ssh\id_ed25519*"
Get-Content "$HOME\.ssh\id_ed25519.pub"
#endregion ps-ssh-keygen

#region ps-ssh-copy
# Windows has no ssh-copy-id: send the public key through ssh and append it to authorized_keys on the server
Get-Content "$HOME\.ssh\id_ed25519.pub" | ssh [username]@[hostname] "mkdir -p ~/.ssh && chmod 700 ~/.ssh && cat >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys"
#endregion ps-ssh-copy

#region ps-ssh-agent
# Once, in PowerShell as administrator: start the agent automatically
Get-Service ssh-agent | Set-Service -StartupType Automatic
Start-Service ssh-agent
# In a normal PowerShell: load the key and list what is loaded
ssh-add "$HOME\.ssh\id_ed25519"
ssh-add -l
#endregion ps-ssh-agent

#region ps-ssh-config
# Create an empty config if there is none (Notepad would save config.txt, which ssh ignores)
if (-not (Test-Path "$HOME\.ssh\config")) { New-Item -ItemType File "$HOME\.ssh\config" | Out-Null }
notepad "$HOME\.ssh\config"
# Check the name: there must be a file "config" without .txt
Get-ChildItem "$HOME\.ssh\config*"
#endregion ps-ssh-config

#region ps-ssh-hostkey
# Remove the stored host key of a server that was rebuilt
ssh-keygen -R 10.10.10.10
# Is there still an entry for it?
ssh-keygen -F 10.10.10.10
# The file itself, to remove a line by hand
notepad "$HOME\.ssh\known_hosts"
#endregion ps-ssh-hostkey

#region ps-ssh-perms
# "UNPROTECTED PRIVATE KEY FILE": remove inherited rights and leave read access to yourself only
icacls "$HOME\.ssh\id_ed25519" /inheritance:r
icacls "$HOME\.ssh\id_ed25519" /grant:r "$($env:USERNAME):(R)"
icacls "$HOME\.ssh\id_ed25519"
#endregion ps-ssh-perms
