#region mon-exporter
# Is the exporter running, and does it answer? (node_exporter listens on port 9100)
systemctl status prometheus-node-exporter
curl -s http://localhost:9100/metrics | head -n 20
# Count the metrics it exposes
curl -s http://localhost:9100/metrics | grep -vc '^#'
#endregion mon-exporter

#region mon-prometheus
# Prometheus listens on port 9090. Which targets does it scrape, and are they up?
curl -s http://localhost:9090/api/v1/targets
# Run a query through the API: up is 1 for every target that answered
curl -s 'http://localhost:9090/api/v1/query?query=up'
# The configuration lives here; check it before a restart
promtool check config /etc/prometheus/prometheus.yml
sudo systemctl restart prometheus
#endregion mon-prometheus

#region mon-grafana
# Grafana listens on port 3000. Health check without logging in
curl -s http://localhost:3000/api/health
#endregion mon-grafana
