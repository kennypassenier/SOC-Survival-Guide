#region ssh-keygen
# Create a key pair: -t type, -f file name, -C comment (shows who the key belongs to)
ssh-keygen -t ed25519 -f ~/.ssh/id_ed25519 -C "[username]@[client-hostname]"
# Two files appear: id_ed25519 (private, stays here) and id_ed25519.pub (public, goes to the server)
ls -l ~/.ssh/id_ed25519*
cat ~/.ssh/id_ed25519.pub
#endregion ssh-keygen

#region ssh-copy
# Put the public key in ~/.ssh/authorized_keys on the server
ssh-copy-id -i ~/.ssh/id_ed25519.pub [username]@[hostname]
# The same by hand, when ssh-copy-id is not available
cat ~/.ssh/id_ed25519.pub | ssh [username]@[hostname] 'mkdir -p ~/.ssh && chmod 700 ~/.ssh && cat >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys'
#endregion ssh-copy

#region ssh-login
# Log in with an explicit key
ssh -i ~/.ssh/id_ed25519 [username]@[hostname]
# Log in with the short name from ~/.ssh/config
ssh [host-alias]
# Run one command on the server without logging in interactively
ssh [host-alias] 'whoami; hostname; uname -r'
#endregion ssh-login

#region ssh-agent
# Start an agent in this shell, load the key and list what is loaded
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519
ssh-add -l
#endregion ssh-agent

#region ssh-hostkey
# Remove the stored host key of a server after it was rebuilt (also keeps a backup in known_hosts.old)
ssh-keygen -R @@net1@@.10
ssh-keygen -R [hostname]
# Is there still an entry for this host?
ssh-keygen -F @@net1@@.10
# Fingerprint of the host key the server offers right now (compare with the console of the server)
ssh-keyscan -t ed25519 @@net1@@.10 | ssh-keygen -lf -
# On the server itself: fingerprint of its own host key
ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
#endregion ssh-hostkey

#region ssh-perms
# ssh refuses keys and files that other users can read or write
chmod 700 ~/.ssh
chmod 600 ~/.ssh/id_ed25519 ~/.ssh/config ~/.ssh/authorized_keys
chmod 644 ~/.ssh/id_ed25519.pub
ls -ld ~ ~/.ssh ~/.ssh/authorized_keys
#endregion ssh-perms

#region ssh-debug
# Show every step of the login: which keys are offered and why the server says no
ssh -v [host-alias]
# Show the settings ssh really uses for this name (after config and defaults)
ssh -G [host-alias]
# Derive the public key from a private key, to find out which key is which
ssh-keygen -y -f ~/.ssh/id_ed25519
#endregion ssh-debug

#region ssh-server
# On the server: test the configuration before restarting, then restart and look at the result
sudo sshd -t
sudo systemctl restart ssh
sudo systemctl status ssh
# Who tried to log in, and with what result
sudo grep sshd /var/log/auth.log | tail -n 20
#endregion ssh-server
