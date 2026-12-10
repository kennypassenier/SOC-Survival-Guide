#region cmd-ssh
:: Create a key pair in your own .ssh folder (type, file, comment)
mkdir "%USERPROFILE%\.ssh"
ssh-keygen -t ed25519 -f "%USERPROFILE%\.ssh\id_ed25519" -C "[username]@[client-hostname]"
:: Load the key in the agent and list what is loaded
ssh-add "%USERPROFILE%\.ssh\id_ed25519"
ssh-add -l
:: Log in with the key, or show every step when it fails
ssh -i "%USERPROFILE%\.ssh\id_ed25519" [username]@[hostname]
ssh -v [username]@[hostname]
:: Remove the stored host key of a server that was rebuilt
ssh-keygen -R 10.10.10.10
:: Rights on the private key: remove inheritance, read access for yourself only
icacls "%USERPROFILE%\.ssh\id_ed25519" /inheritance:r
icacls "%USERPROFILE%\.ssh\id_ed25519" /grant:r "%USERNAME%:(R)"
#endregion cmd-ssh
