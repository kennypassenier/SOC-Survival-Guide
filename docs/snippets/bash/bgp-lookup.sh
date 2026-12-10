#region bgp-lg
# Which paths does RIPE RIS know for a prefix? (RIPEstat looking glass, answer is JSON)
wget -q --no-hsts -O lg.json 'https://stat.ripe.net/data/looking-glass/data.json?resource=1.1.1.0/24'
# The interesting fields: rrcs (collectors), peers, as_path
grep -o '"as_path": "[^"]*"' lg.json | head -n 5
#endregion bgp-lg

#region bgp-rpki
# Does the origin AS match a ROA for this prefix? resource is the AS number, prefix the announced prefix
wget -q --no-hsts -O - 'https://stat.ripe.net/data/rpki-validation/data.json?resource=3333&prefix=193.0.0.0/21'
# The answer has a status field: valid, invalid_asn, invalid_length or unknown
#endregion bgp-rpki
