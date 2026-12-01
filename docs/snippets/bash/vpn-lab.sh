#region vpn-lab
# Start GNS3 op de achtergrond en open het project VPN Basics
gns3 &

# Op Linux-A (192.168.1.0/24): ping Linux-B over de tunnel, 8 pakketten
ping -c 8 10.10.10.10

# Op Linux-B (10.10.10.0/24): ping Linux-A in de andere richting
ping -c 8 192.168.1.10
#endregion vpn-lab
