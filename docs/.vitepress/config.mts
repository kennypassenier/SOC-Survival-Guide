import { defineConfig } from 'vitepress'
import { withMermaid } from 'vitepress-plugin-mermaid'
import taskLists from 'markdown-it-task-lists'
import abbr from 'markdown-it-abbr'
import { groupIconMdPlugin, groupIconVitePlugin } from 'vitepress-plugin-group-icons'
import exampleNames from './example-names.json'

// Replaces at-sign tokens (two @ characters around a key) with the values from example-names.json, in prose, inline code and code blocks.
const applyExampleNames = (text: string) =>
    text.replace(/@@([a-z0-9_]+)@@/g, (match, key) => key === 'at' ? '@@' : (key in exampleNames ? (exampleNames as Record<string, string>)[key] : match))

const exampleNamesPlugin = (md: any) => {
    md.core.ruler.push('example_names', (state: any) => {
        for (const token of state.tokens) {
            if (['fence', 'code_block', 'html_block'].includes(token.type)) token.content = applyExampleNames(token.content)
            for (const child of token.children ?? []) {
                if (['text', 'code_inline', 'html_inline'].includes(child.type)) child.content = applyExampleNames(child.content)
            }
        }
    })
}

const repo = 'https://github.com/kennypassenier/SOC-Survival-Guide'

const cliSidebar = {
    text: 'CLI Referentie',
    collapsed: false,
    items: [
        { text: 'Overview & equivalents', link: '/scripting/' },
        { text: 'PowerShell', link: '/scripting/powershell' },
        { text: 'BASH', link: '/scripting/bash' },
        { text: 'CMD', link: '/scripting/cmd' }
    ]
}

export default withMermaid({
    ...defineConfig({
    vite: {
        plugins: [groupIconVitePlugin({
            customIcon: {
                powershell: 'vscode-icons:file-type-powershell',
                bash: 'vscode-icons:file-type-shell',
                linux: 'logos:linux-tux',
                cmd: 'vscode-icons:file-type-bat'
            }
        })],
        optimizeDeps: { include: ['mermaid > fastdom', 'mermaid > fastdom/extensions/fastdom-promised.js'] }
    },
    title: 'SOC Survival Guide',
    description: 'Naslagwerk voor de SOC-analist: CLI-referenties, netwerkmodellen, Windows, Linux en security.',
    lang: 'nl-NL',
    base: '/SOC-Survival-Guide/',

    cleanUrls: true,
    lastUpdated: true,
    sitemap: { hostname: 'https://kennypassenier.github.io/SOC-Survival-Guide/' },

    markdown: {
        math: true,
        config: (md) => {
            md.use(taskLists, { enabled: true })
            md.use(abbr)
            md.use(groupIconMdPlugin)
            md.use(exampleNamesPlugin)
        },
        // Code blocks (including <<< snippet imports) are highlighted from their final source text.
        codeTransformers: [{ preprocess: (code: string) => applyExampleNames(code) }],
        lineNumbers: true,
        image: { lazyLoading: true },
        container: {
            tipLabel: 'Tip',
            warningLabel: 'Let op',
            dangerLabel: 'Gevaar',
            infoLabel: 'Info',
            detailsLabel: 'Details'
        }
    },

    themeConfig: {
        search: {
            provider: 'local',
            options: {
                translations: {
                    button: { buttonText: 'Zoeken', buttonAriaLabel: 'Zoeken' },
                    modal: {
                        noResultsText: 'Geen resultaten voor',
                        resetButtonTitle: 'Zoekopdracht wissen',
                        footer: { selectText: 'selecteren', navigateText: 'navigeren', closeText: 'sluiten' }
                    }
                }
            }
        },

        outline: { level: [2, 3], label: 'Op deze pagina' },
        docFooter: { prev: 'Vorige pagina', next: 'Volgende pagina' },
        lastUpdated: { text: 'Laatst bijgewerkt' },
        returnToTopLabel: 'Terug naar boven',
        sidebarMenuLabel: 'Menu',
        darkModeSwitchLabel: 'Thema',
        lightModeSwitchTitle: 'Naar licht thema',
        darkModeSwitchTitle: 'Naar donker thema',
        externalLinkIcon: true,

        editLink: {
            pattern: `${repo}/edit/main/docs/:path`,
            text: 'Bewerk deze pagina op GitHub'
        },
        socialLinks: [{ icon: 'github', link: repo }],
        footer: {
            message: 'Persoonlijke kennisbank, gebouwd met VitePress.',
            copyright: 'MIT-licentie'
        },

        nav: [
            { text: 'Networking', link: '/networking/', activeMatch: '/networking/' },
            { text: 'Windows', link: '/windows/', activeMatch: '/windows/' },
            { text: 'Linux', link: '/linux/', activeMatch: '/linux/' },
            { text: 'Security', link: '/security/', activeMatch: '/security/' },
            { text: 'Tools', link: '/tools/', activeMatch: '/tools/' },
            { text: 'SOC', link: '/soc/', activeMatch: '/soc/' },
            { text: 'Detection', link: '/detection/', activeMatch: '/detection/' },
            { text: 'Guides', link: '/guides/', activeMatch: '/guides/' },
            {
                text: 'CLI Referentie',
                activeMatch: '/scripting/',
                items: [
                    { text: 'Overview & equivalents', link: '/scripting/' },
                    { text: 'PowerShell', link: '/scripting/powershell' },
                    { text: 'BASH', link: '/scripting/bash' },
                    { text: 'CMD', link: '/scripting/cmd' }
                ]
            },
            {
                text: 'Progress',
                items: [
                    { text: 'Work in progress', link: '/Work_In_Progress' },
                    { text: 'Roadmap', link: '/roadmap' }
                ]
            },
            { text: 'Glossary', link: '/glossary' },
            { text: 'Voorbeeldnamen', link: '/example-names' }
        ],

        sidebar: {
            '/networking/': [
                {
                    text: 'Reference models',
                    items: [
                        { text: 'Overview', link: '/networking/' },
                        { text: 'OSI model', link: '/networking/osi-model' },
                        { text: 'TCP/IP model', link: '/networking/tcp-ip-model' },
                        { text: 'Packet Lifecycle', link: '/networking/packet-lifecycle' },
                        { text: 'Ports & Protocols', link: '/networking/ports-and-protocols' }
                    ]
                },
                {
                    text: 'Core concepts',
                    items: [
                        { text: 'Frame', link: '/networking/frame' },
                        { text: 'Packet', link: '/networking/packet' },
                        { text: 'Segment', link: '/networking/segment' },
                        { text: 'Encapsulation', link: '/networking/encapsulation' },
                        { text: 'MAC address', link: '/networking/mac-address' },
                        { text: 'Three-way handshake', link: '/networking/three-way-handshake' }
                    ]
                },
                {
                    text: 'Network & infrastructure',
                    items: [
                        { text: 'IP addressing', link: '/networking/ip-addressing-basics' },
                        { text: 'NAT & connection tracking', link: '/networking/nat' },
                        { text: 'Network devices', link: '/networking/network-device-basics' },
                        { text: 'VPN', link: '/networking/vpn-basics' },
                        { text: 'Troubleshooting', link: '/networking/network-troubleshooting-basics' }
                    ]
                },
                {
                    text: 'Services',
                    items: [
                        { text: 'DHCP', link: '/networking/dhcp-basics' },
                        { text: 'DNS', link: '/networking/dns-basics' },
                        { text: 'DNSSEC', link: '/networking/dnssec' }
                    ]
                },
                {
                    text: 'Switching & routing',
                    items: [
                        { text: 'Switching & L2 attacks', link: '/networking/switching-basics' },
                        { text: 'Routing, OSPF & VRRP', link: '/networking/routing-basics' },
                        { text: 'BGP & the internet', link: '/networking/bgp-and-the-internet' }
                    ]
                },
                {
                    text: 'Tunnels & troubleshooting',
                    items: [
                        { text: 'Tunnels', link: '/networking/tunnels-basics' },
                        { text: 'MTU & MSS', link: '/networking/mtu-and-mss' },
                        { text: 'Troubleshooting per layer', link: '/networking/troubleshooting-by-layer' },
                        { text: 'Network measurement', link: '/networking/network-measurement' }
                    ]
                },
                cliSidebar
            ],

            '/windows/': [
                {
                    text: 'Windows',
                    items: [
                        { text: 'Overview', link: '/windows/' },
                        { text: 'CLI Basics', link: '/windows/windows-cli-basics' },
                        { text: 'File system', link: '/windows/windows-file-system-basics' },
                        { text: 'Services', link: '/windows/windows-services' },
                        { text: 'Important files', link: '/windows/important-files' }
                    ]
                },
                {
                    text: 'Domain management',
                    items: [
                        { text: 'Active Directory', link: '/windows/active-directory-basics' },
                        { text: 'Group Policy', link: '/windows/group-policy-basics' }
                    ]
                },
                cliSidebar
            ],

            '/linux/': [
                {
                    text: 'Linux',
                    items: [
                        { text: 'Overview', link: '/linux/' },
                        { text: 'CLI Basics', link: '/linux/linux-cli-basics' },
                        { text: 'File system', link: '/linux/linux-file-system-basics' },
                        { text: 'Important files', link: '/linux/important-files' },
                        { text: 'SSH keys & files', link: '/linux/ssh-keys' }
                    ]
                },
                cliSidebar
            ],

            '/security/': [
                {
                    text: 'Defense & continuity',
                    items: [
                        { text: 'Overview', link: '/security/' },
                        { text: 'Access Control', link: '/security/access-control-basics' },
                        { text: 'Firewalls', link: '/security/firewall-basics' },
                        { text: 'IDS & IPS', link: '/security/ids-basics' },
                        { text: 'Antivirus', link: '/security/antivirus-basics' },
                        { text: 'Backup & recovery', link: '/security/data-backup-and-recovery-basics' }
                    ]
                },
                {
                    text: 'Vulnerabilities',
                    items: [
                        { text: 'Vulnerability scanning', link: '/security/vulnerability-scanning-basics' },
                        { text: 'Patching', link: '/security/patching-basics' },
                        { text: 'Container security', link: '/security/container-security' }
                    ]
                },
                {
                    text: 'Foundations',
                    items: [
                        { text: 'Security fundamentals', link: '/security/security-fundamentals' },
                        { text: 'Kill Chain & ATT&CK', link: '/security/attack-frameworks' },
                        { text: 'GRC', link: '/security/grc-basics' },
                        { text: 'IR, BC & DR', link: '/security/continuity-planning' }
                    ]
                },
                {
                    text: 'Cryptography',
                    items: [
                        { text: 'Basics', link: '/security/cryptography-basics' },
                        { text: 'Symmetric', link: '/security/symmetric-cryptography' },
                        { text: 'Asymmetric', link: '/security/asymmetric-cryptography' },
                        { text: 'Hash functions', link: '/security/cryptographic-hash-functions' }
                    ]
                },
                cliSidebar
            ],

            '/tools/': [
                {
                    text: 'Analysis & scanning',
                    items: [
                        { text: 'Overview', link: '/tools/' },
                        { text: 'Wireshark', link: '/tools/wireshark-basics' },
                        { text: 'tcpdump & TShark', link: '/tools/packet-capture' },
                        { text: 'Nmap', link: '/tools/nmap-basics' },
                        { text: 'Snort', link: '/tools/snort-basics' },
                        { text: 'OpenVAS', link: '/tools/openvas-basics' },
                        { text: 'Prometheus & Grafana', link: '/tools/prometheus-grafana' }
                    ]
                },
                cliSidebar
            ],

            '/soc/': [
                {
                    text: 'SOC Operations',
                    items: [
                        { text: 'Overview', link: '/soc/' },
                        { text: 'Defensive security & risk', link: '/soc/defensive-security-and-risk' },
                        { text: 'SOC roles & operations', link: '/soc/soc-roles-and-operations' },
                        { text: 'Security ticketing', link: '/soc/security-ticketing' }
                    ]
                },
                cliSidebar
            ],

            '/detection/': [
                {
                    text: 'Logs',
                    items: [
                        { text: 'Overview', link: '/detection/' },
                        { text: 'Log analysis', link: '/detection/log-analysis-basics' },
                        { text: 'Windows event logs', link: '/detection/windows-event-logs' }
                    ]
                },
                {
                    text: 'SIEM',
                    items: [
                        { text: 'SIEM basics', link: '/detection/siem-basics' },
                        { text: 'Search expressions', link: '/detection/siem-search-expressions' },
                        { text: 'Detection & alerting', link: '/detection/siem-detection-and-alerting' },
                        { text: 'Dashboards', link: '/detection/siem-dashboards' }
                    ]
                },
                {
                    text: 'Network',
                    items: [
                        { text: 'Network detection', link: '/detection/network-detection-basics' },
                        { text: 'Network observables', link: '/detection/network-observables' },
                        { text: 'Web activity logs', link: '/detection/web-activity-logs' },
                        { text: 'VPN & tunnel traffic', link: '/detection/vpn-traffic' },
                        { text: 'C2 & beaconing', link: '/detection/c2-beaconing' },
                        { text: 'IOC', link: '/detection/ioc' }
                    ]
                },
                {
                    text: 'Host',
                    items: [
                        { text: 'Host detection', link: '/detection/host-detection-basics' },
                        { text: 'EDR basics', link: '/detection/edr-basics' },
                        { text: 'Execution in Windows', link: '/detection/execution-in-windows' },
                        { text: 'Persistence in Windows', link: '/detection/persistence-in-windows' },
                        { text: 'Lateral movement', link: '/detection/lateral-movement' }
                    ]
                },
                {
                    text: 'Phishing',
                    items: [
                        { text: 'Spearphishing link', link: '/detection/spearphishing-with-a-link' },
                        { text: 'Spearphishing attachment', link: '/detection/spearphishing-with-an-attachment' }
                    ]
                },
                cliSidebar
            ],

            '/guides/': [
                {
                    text: 'Network',
                    items: [
                        { text: 'Overview', link: '/guides/' },
                        { text: 'Network outage', link: '/guides/network-outage' },
                        { text: 'Service unreachable', link: '/guides/service-unreachable' },
                        { text: 'VPN tunnel down', link: '/guides/vpn-tunnel' },
                        { text: 'SSH login fails', link: '/guides/ssh-login-fails' },
                        { text: 'Explore an unknown network', link: '/guides/unknown-network' }
                    ]
                },
                {
                    text: 'Investigation',
                    items: [
                        { text: 'Windows triage', link: '/guides/windows-triage' },
                        { text: 'Suspicious traffic', link: '/guides/pcap-analysis' },
                        { text: 'Observable research', link: '/guides/observable-research' },
                        { text: 'SIEM or EDR alert', link: '/guides/siem-alert-triage' },
                        { text: 'Login attempts', link: '/guides/login-attempts' },
                        { text: 'New or changed account', link: '/guides/new-account' },
                        { text: 'New service or task', link: '/guides/new-persistence' },
                        { text: 'Suspicious process', link: '/guides/suspicious-process' },
                        { text: 'Web activity of a host', link: '/guides/web-activity-hunt' },
                        { text: 'Suspicious email', link: '/guides/phishing-mail' },
                        { text: 'Unknown log file', link: '/guides/log-analysis' }
                    ]
                },
                {
                    text: 'Maintenance',
                    items: [
                        { text: 'Patching', link: '/guides/patching' },
                        { text: 'Unquoted service path', link: '/guides/unquoted-service-path' }
                    ]
                },
                cliSidebar
            ],

            '/scripting/': [
                {
                    text: 'CLI Referentie',
                    items: [
                        { text: 'Overview & equivalents', link: '/scripting/' },
                        { text: 'PowerShell', link: '/scripting/powershell' },
                        { text: 'BASH', link: '/scripting/bash' },
                        { text: 'CMD', link: '/scripting/cmd' }
                    ]
                },
                {
                    text: 'Scripting',
                    items: [
                        { text: 'PowerShell basics', link: '/scripting/powershell-basics' },
                        { text: 'BASH scripting', link: '/scripting/bash-scripting-basics' },
                        { text: 'Python', link: '/scripting/python-basics' }
                    ]
                }
            ]
        }
    }
}),
    mermaid: {
        theme: 'default',
        themeVariables: { fontSize: '18px' },
        flowchart: { useMaxWidth: false, htmlLabels: true, padding: 16, nodeSpacing: 40, rankSpacing: 50 },
        sequence: { useMaxWidth: false, actorFontSize: 18, messageFontSize: 17, noteFontSize: 16, width: 170, boxMargin: 10 }
    },
    mermaidPlugin: { class: 'mermaid' }
})
