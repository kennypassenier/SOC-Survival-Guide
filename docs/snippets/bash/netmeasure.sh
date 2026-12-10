#region nm-counters
# Counters per interface: bytes, packets, errors, drops (-s adds the statistics)
ip -s link show eth0
# Run it twice, a few seconds apart: the difference is the traffic in that interval
#endregion nm-counters

#region nm-mtr
# Path and loss per hop: -n no names, -c 2 two rounds, -r report
mtr -n -c 2 -r 10.10.10.10
#endregion nm-mtr

#region nm-iperf
# Server side: -s server, -1 one client then exit, -D run in the background
iperf3 -s -1 -D
# Client side: -c server address, -t seconds
iperf3 -c 10.10.10.10 -t 5
# Reverse direction: the server sends and the client receives
iperf3 -c 10.10.10.10 -t 5 -R
# UDP at a fixed rate: -u UDP, -b bandwidth. Loss and jitter show at the receiver
iperf3 -c 10.10.10.10 -u -b 10M -t 5
# Show the server's own report as well
iperf3 -c 10.10.10.10 -u -b 10M -t 5 --get-server-output
#endregion nm-iperf

#region nm-tbf
# Limit the rate of what this host sends (token bucket filter)
# burst must hold at least one full frame (1514 bytes), or traffic stalls
sudo tc qdisc add dev eth0 root tbf rate 1mbit burst 32kbit latency 50ms
# Remove it again
sudo tc qdisc del dev eth0 root
#endregion nm-tbf

#region nm-netem
# Add delay, jitter or loss to what this host sends
sudo tc qdisc add dev eth0 root netem delay 100ms
sudo tc qdisc change dev eth0 root netem delay 50ms 20ms
sudo tc qdisc change dev eth0 root netem loss 5%
# Show the qdisc with its counters, then remove it
tc -s qdisc show dev eth0
sudo tc qdisc del dev eth0 root
#endregion nm-netem
