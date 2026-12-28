/* =====================================================================
   St. Jude Cloud Medical Center — Publication-Grade Interactive SVG
   5-Layer Single-Hospital Cloud Architecture + External HL7/FHIR Bridge
   (Readable, normal-scale typography with zero overlap)
   ===================================================================== */
(function () {
  window.MedCloud = window.MedCloud || {};

  const NODES = {
    public: {
      layer: 'Layer 1 · Client Access',
      title: 'Public Hospital Homepage',
      role: 'Clean public-facing website for St. Jude Cloud Medical Center. Exposes zero cloud telemetry, architecture diagrams, or patient data.',
      protocol: 'HTTPS / TLS 1.3',
      status: 'Healthy · 99.98%',
      specs: [['Routes', '#/, #departments, #loginHub'], ['Exposed Telemetry', 'None (Blocked)'], ['Assets', 'Static HTML/CSS/SVG']]
    },
    portals: {
      layer: 'Layer 1 · Client Access',
      title: '3 Isolated Role Portals',
      role: 'Strictly separated Patient PHR (Read-Only), Doctor Clinical Workbench (CRUD), and Admin Control Plane.',
      protocol: 'HTTPS / Session Token',
      status: 'Healthy · Active',
      specs: [['Isolation', 'Zero Cross-Role Leakage'], ['Patient Scope', 'Own Record Only'], ['Unauthorized Route', 'HTTP 403 + Audit Log']]
    },
    gateway: {
      layer: 'Layer 2 · Edge Security & Gateway',
      title: 'TLS 1.3 Gateway & 3 RPM Rate Limiter',
      role: 'Single encrypted ingress terminating TLS 1.3 and enforcing a strict 3 requests/minute sliding quota per active session.',
      protocol: 'TLS 1.3 + HTTP 429',
      status: 'Enforcing · 3 req/min',
      specs: [['Quota Window', '60 Seconds'], ['Overflow Action', 'HTTP 429 + Countdown'], ['Abuse Protection', 'Logged to Audit Sink']]
    },
    rbac: {
      layer: 'Layer 2 · Edge Security & Gateway',
      title: 'Authentication & RBAC Policy Guard',
      role: 'Verifies unique credentials (PAT-*, DOC-*, ADM-*) and enforces least-privilege route and mutation permissions.',
      protocol: 'Role Policy Engine',
      status: 'Strict Mode ON',
      specs: [['Patient', 'Read-Only PHR & Bills'], ['Doctor', 'Clinical CRUD Only'], ['Admin', 'Full Governance']]
    },
    ehr: {
      layer: 'Layer 3 · Hospital Cloud Application',
      title: 'Core EHR & Clinical CRUD Service',
      role: 'Manages in-house diagnoses, causes, medications, treatments, operations, vitals, and unified patient timelines.',
      protocol: 'REST / JSON',
      status: 'Healthy · 32 ms avg',
      specs: [['Record Tagging', 'In-House vs Imported'], ['Sync Latency', '< 50 ms local'], ['Validation', 'Required Schema Checks']]
    },
    billing: {
      layer: 'Layer 3 · Hospital Cloud Application',
      title: 'Billing, Scans & Audit Microservice',
      role: 'Handles itemized hospital invoices, diagnostic scan report viewers, PDF exports, telemetry, and immutable security logs.',
      protocol: 'REST / JSON',
      status: 'Healthy · 29 ms avg',
      specs: [['Exports', 'Printable PDF / Invoices'], ['Audit Sink', 'Append-Only (120 max)'], ['Telemetry', 'Latency & 429/403 Hits']]
    },
    fhir: {
      layer: 'Layer 4 · External Record Ingestion Bridge',
      title: 'External Hospital Import Adapter (HL7 / FHIR)',
      role: 'Inbound integration pipeline that securely imports patients’ historical records from external hospitals into St. Jude Cloud.',
      protocol: 'HL7 FHIR R4 / HTTPS',
      status: 'Connected · Inbound',
      specs: [['Direction', 'Inbound Only (Read-Sync)'], ['Provenance Tag', 'Source Hospital + Date'], ['Badge Color', 'Indigo (#4338CA)']]
    },
    db: {
      layer: 'Layer 5 · Cloud Data & Resilience',
      title: 'Encrypted Hospital Cloud DB',
      role: 'Stores structured patient demographics, in-house EHR records, imported external histories, doctor registry, and billing.',
      protocol: 'AES-256 at Rest',
      status: 'Synced · Primary',
      specs: [['Encryption', 'AES-256-GCM (Concept)'], ['Backup Target', 'Daily + 15m RPO'], ['Demo Backing', 'localStorage v1']]
    },
    imaging: {
      layer: 'Layer 5 · Cloud Data & Resilience',
      title: 'Medical Imaging Object Storage',
      role: 'Dedicated encrypted object storage bucket for MRI, CT, X-Ray, Ultrasound, ECG, and pathology lab report artifacts.',
      protocol: 'SSE-KMS / Object API',
      status: 'Healthy · Online',
      specs: [['Formats', 'DICOM / PDF / Lab JSON'], ['Access Control', 'RBAC Signed Read'], ['Retention', 'Hospital Policy']]
    },
    replica: {
      layer: 'Layer 5 · Cloud Data & Resilience',
      title: 'Automated Backup & Failover Replica',
      role: 'Continuous cross-AZ standby replica ensuring high availability and disaster recovery for hospital clinical care.',
      protocol: 'Sync Replication',
      status: 'Standby · Ready',
      specs: [['Failover RTO', '< 60 sec (Target)'], ['Availability', '99.98% SLA'], ['Integrity', 'SHA-256 Checksums']]
    }
  };

  function renderSVG(selectedId) {
    const sel = (id) => (id === selectedId ? ' selected' : '');
    return `
    <div class="arch-svg-wrap">
      <svg class="arch-svg" viewBox="0 0 1060 615" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Single-Hospital Cloud Healthcare Architecture Diagram">
        <defs>
          <marker id="arrTeal" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 1L10 5L0 9Z" fill="#0B6E87"/>
          </marker>
          <marker id="arrIndigo" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 1L10 5L0 9Z" fill="#4338CA"/>
          </marker>
          <marker id="arrSlate" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 1L10 5L0 9Z" fill="#475569"/>
          </marker>
        </defs>

        <!-- TIER 1: CLIENT ACCESS LAYER -->
        <rect x="16" y="16" width="714" height="114" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.4"/>
        <text x="34" y="40" font-family="JetBrains Mono, monospace" font-size="12.5" font-weight="700" fill="#0B6E87">LAYER 1 · CLIENT ACCESS LAYER</text>

        <g class="svg-node${sel('public')}" data-arch="public">
          <rect class="node-box" x="34" y="54" width="320" height="62" rx="8" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.6"/>
          <rect x="48" y="69" width="32" height="32" rx="7" fill="#ECFAFD"/>
          <path d="M64 77v16M56 85h16" stroke="#0B6E87" stroke-width="2.4" stroke-linecap="round"/>
          <text x="92" y="81" font-family="Inter, Segoe UI, sans-serif" font-size="15" font-weight="700" fill="#0B192C">Public Hospital Homepage</text>
          <text x="92" y="101" font-family="Inter, Segoe UI, sans-serif" font-size="12.5" fill="#475569">No telemetry · No architecture · Login Hub</text>
        </g>

        <g class="svg-node${sel('portals')}" data-arch="portals">
          <rect class="node-box" x="378" y="54" width="334" height="62" rx="8" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.6"/>
          <rect x="392" y="69" width="32" height="32" rx="7" fill="#ECFAFD"/>
          <rect x="400" y="77" width="16" height="16" rx="3" fill="none" stroke="#0B6E87" stroke-width="2.2"/>
          <text x="436" y="81" font-family="Inter, Segoe UI, sans-serif" font-size="15" font-weight="700" fill="#0B192C">3 Isolated Role Portals</text>
          <text x="436" y="101" font-family="Inter, Segoe UI, sans-serif" font-size="12.5" fill="#475569">Patient PHR · Doctor Workbench · Admin</text>
        </g>

        <!-- Arrows T1 -> T2 -->
        <line x1="194" y1="130" x2="194" y2="168" stroke="#0B6E87" stroke-width="2.2" marker-end="url(#arrTeal)"/>
        <line x1="545" y1="130" x2="545" y2="168" stroke="#0B6E87" stroke-width="2.2" marker-end="url(#arrTeal)"/>
        <text x="206" y="153" font-family="JetBrains Mono, monospace" font-size="11.5" fill="#0B6E87" font-weight="700">TLS 1.3</text>
        <text x="557" y="153" font-family="JetBrains Mono, monospace" font-size="11.5" fill="#0B6E87" font-weight="700">HTTPS + ID</text>

        <!-- TIER 2: EDGE SECURITY & GATEWAY -->
        <rect x="16" y="170" width="714" height="114" rx="12" fill="#FFFBEB" stroke="#FDE68A" stroke-width="1.4"/>
        <text x="34" y="194" font-family="JetBrains Mono, monospace" font-size="12.5" font-weight="700" fill="#92400E">LAYER 2 · EDGE SECURITY &amp; GATEWAY LAYER</text>

        <g class="svg-node${sel('gateway')}" data-arch="gateway">
          <rect class="node-box" x="34" y="208" width="320" height="62" rx="8" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.6"/>
          <rect x="48" y="223" width="32" height="32" rx="7" fill="#FEF2F2"/>
          <path d="M64 229l9 3.5v6.5c0 4.5-4 7.8-9 10-5-2.2-9-5.5-9-10v-6.5l9-3.5z" fill="none" stroke="#B91C1C" stroke-width="2"/>
          <text x="92" y="235" font-family="Inter, Segoe UI, sans-serif" font-size="15" font-weight="700" fill="#0B192C">API Gateway + Rate Limiter</text>
          <text x="92" y="255" font-family="JetBrains Mono, monospace" font-size="12" fill="#991B1B" font-weight="600">Strict 3 req/min · HTTP 429 Countdown</text>
        </g>

        <line x1="354" y1="239" x2="376" y2="239" stroke="#475569" stroke-width="2.2" marker-end="url(#arrSlate)"/>

        <g class="svg-node${sel('rbac')}" data-arch="rbac">
          <rect class="node-box" x="378" y="208" width="334" height="62" rx="8" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.6"/>
          <rect x="392" y="223" width="32" height="32" rx="7" fill="#FFFBEB"/>
          <rect x="401" y="238" width="14" height="10" rx="2" fill="none" stroke="#B45309" stroke-width="2"/>
          <path d="M404 238v-3.5a4 4 0 0 1 8 0v3.5" fill="none" stroke="#B45309" stroke-width="2"/>
          <text x="436" y="235" font-family="Inter, Segoe UI, sans-serif" font-size="15" font-weight="700" fill="#0B192C">Auth &amp; RBAC Policy Guard</text>
          <text x="436" y="255" font-family="Inter, Segoe UI, sans-serif" font-size="12.5" fill="#475569">PAT / DOC / ADM · HTTP 403 Enforcement</text>
        </g>

        <!-- Arrows T2 -> T3 -->
        <line x1="194" y1="284" x2="194" y2="322" stroke="#0B6E87" stroke-width="2.2" marker-end="url(#arrTeal)"/>
        <line x1="545" y1="284" x2="545" y2="322" stroke="#0B6E87" stroke-width="2.2" marker-end="url(#arrTeal)"/>
        <text x="206" y="307" font-family="JetBrains Mono, monospace" font-size="11.5" fill="#0B6E87" font-weight="700">Authorized</text>
        <text x="557" y="307" font-family="JetBrains Mono, monospace" font-size="11.5" fill="#0B6E87" font-weight="700">Role Verified</text>

        <!-- TIER 3: HOSPITAL CLOUD APPLICATION LAYER -->
        <rect x="16" y="324" width="714" height="114" rx="12" fill="#ECFAFD" stroke="#A5E3EF" stroke-width="1.4"/>
        <text x="34" y="348" font-family="JetBrains Mono, monospace" font-size="12.5" font-weight="700" fill="#0B6E87">LAYER 3 · ST. JUDE HOSPITAL CLOUD APPLICATION LAYER</text>

        <g class="svg-node${sel('ehr')}" data-arch="ehr">
          <rect class="node-box" x="34" y="362" width="320" height="62" rx="8" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.6"/>
          <rect x="48" y="377" width="32" height="32" rx="7" fill="#F0FDF4"/>
          <path d="M56 393h16M64 385v16" stroke="#15803D" stroke-width="2.2" stroke-linecap="round"/>
          <text x="92" y="389" font-family="Inter, Segoe UI, sans-serif" font-size="15" font-weight="700" fill="#0B192C">Core EHR &amp; Clinical CRUD</text>
          <text x="92" y="409" font-family="Inter, Segoe UI, sans-serif" font-size="12.5" fill="#475569">Diseases · Meds · Surgeries · Timelines</text>
        </g>

        <g class="svg-node${sel('billing')}" data-arch="billing">
          <rect class="node-box" x="378" y="362" width="334" height="62" rx="8" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.6"/>
          <rect x="392" y="377" width="32" height="32" rx="7" fill="#F1F5F9"/>
          <path d="M401 386h14M401 393h14M401 400h9" stroke="#0B192C" stroke-width="2" stroke-linecap="round"/>
          <text x="436" y="389" font-family="Inter, Segoe UI, sans-serif" font-size="15" font-weight="700" fill="#0B192C">Billing, Scans &amp; Audit Service</text>
          <text x="436" y="409" font-family="Inter, Segoe UI, sans-serif" font-size="12.5" fill="#475569">Invoices · PDF Export · Telemetry · Logs</text>
        </g>

        <!-- Arrows T3 -> T5 -->
        <line x1="194" y1="438" x2="180" y2="474" stroke="#475569" stroke-width="2.2" marker-end="url(#arrSlate)"/>
        <line x1="400" y1="438" x2="400" y2="474" stroke="#475569" stroke-width="2.2" marker-end="url(#arrSlate)"/>
        <line x1="600" y1="438" x2="620" y2="474" stroke="#475569" stroke-width="2.2" marker-end="url(#arrSlate)"/>
        <text x="412" y="460" font-family="JetBrains Mono, monospace" font-size="11.5" fill="#475569" font-weight="700">AES-256 Encrypted Write</text>

        <!-- TIER 5: CLOUD DATA & RESILIENCE LAYER -->
        <rect x="16" y="476" width="1028" height="122" rx="12" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1.4"/>
        <text x="34" y="502" font-family="JetBrains Mono, monospace" font-size="12.5" font-weight="700" fill="#334155">LAYER 5 · CLOUD DATA, IMAGING &amp; RESILIENCE LAYER</text>

        <g class="svg-node${sel('db')}" data-arch="db">
          <rect class="node-box" x="34" y="516" width="320" height="66" rx="8" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.6"/>
          <ellipse cx="64" cy="540" rx="11" ry="4.5" fill="none" stroke="#0B6E87" stroke-width="2"/>
          <path d="M53 540v14c0 2.5 5 4.5 11 4.5s11-2 11-4.5v-14" fill="none" stroke="#0B6E87" stroke-width="2"/>
          <text x="90" y="544" font-family="Inter, Segoe UI, sans-serif" font-size="15" font-weight="700" fill="#0B192C">Encrypted Hospital Cloud DB</text>
          <text x="90" y="565" font-family="Inter, Segoe UI, sans-serif" font-size="12.5" fill="#475569">In-House + Imported · AES-256</text>
        </g>

        <g class="svg-node${sel('imaging')}" data-arch="imaging">
          <rect class="node-box" x="372" y="516" width="320" height="66" rx="8" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.6"/>
          <rect x="388" y="536" width="22" height="22" rx="3.5" fill="none" stroke="#0B6E87" stroke-width="2"/>
          <circle cx="395" cy="543" r="2.2" fill="#0B6E87"/>
          <path d="M390 555l5.5-5.5 4.5 3.5 5.5-5.5 2.5 3.5" fill="none" stroke="#0B6E87" stroke-width="1.8"/>
          <text x="424" y="544" font-family="Inter, Segoe UI, sans-serif" font-size="15" font-weight="700" fill="#0B192C">Medical Imaging Object Store</text>
          <text x="424" y="565" font-family="Inter, Segoe UI, sans-serif" font-size="12.5" fill="#475569">MRI · CT · X-Ray · ECG · Lab PDFs</text>
        </g>

        <g class="svg-node${sel('replica')}" data-arch="replica">
          <rect class="node-box" x="710" y="516" width="316" height="66" rx="8" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.6"/>
          <path d="M739 538a10 10 0 1 1-6.5 2.8" fill="none" stroke="#15803D" stroke-width="2.1" stroke-linecap="round"/>
          <path d="M732 536v6h6" fill="none" stroke="#15803D" stroke-width="2.1" stroke-linecap="round"/>
          <text x="764" y="544" font-family="Inter, Segoe UI, sans-serif" font-size="15" font-weight="700" fill="#0B192C">Backup &amp; Failover Replica</text>
          <text x="764" y="565" font-family="Inter, Segoe UI, sans-serif" font-size="12.5" fill="#475569">Cross-AZ Standby · 15m RPO · 99.98%</text>
        </g>

        <!-- TIER 4: EXTERNAL RECORD INGESTION BRIDGE -->
        <rect x="758" y="16" width="286" height="422" rx="12" fill="#EEF2FF" stroke="#C7D2FE" stroke-width="1.6" stroke-dasharray="7 5"/>
        <text x="776" y="40" font-family="JetBrains Mono, monospace" font-size="12" font-weight="700" fill="#4338CA">LAYER 4 · EXTERNAL IMPORT</text>

        <rect x="776" y="56" width="250" height="84" rx="8" fill="#FFFFFF" stroke="#C7D2FE" stroke-width="1.5"/>
        <text x="792" y="83" font-family="Inter, Segoe UI, sans-serif" font-size="14.5" font-weight="700" fill="#312E81">External Hospitals</text>
        <text x="792" y="104" font-family="Inter, Segoe UI, sans-serif" font-size="12.5" fill="#475569">Manipal · Narayana · Fortis</text>
        <text x="792" y="123" font-family="Inter, Segoe UI, sans-serif" font-size="12.5" fill="#475569">Apollo · Columbia (Past Care)</text>

        <line x1="901" y1="140" x2="901" y2="196" stroke="#4338CA" stroke-width="2.2" marker-end="url(#arrIndigo)"/>
        <text x="912" y="173" font-family="JetBrains Mono, monospace" font-size="11.5" fill="#4338CA" font-weight="700">Inbound Sync</text>

        <g class="svg-node ext${sel('fhir')}" data-arch="fhir">
          <rect class="node-box" x="776" y="198" width="250" height="128" rx="8" fill="#FFFFFF" stroke="#818CF8" stroke-width="2"/>
          <text x="792" y="223" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="#4338CA">HL7 / FHIR R4 ADAPTER</text>
          <text x="792" y="248" font-family="Inter, Segoe UI, sans-serif" font-size="15" font-weight="700" fill="#0B192C">External Import Bridge</text>
          <text x="792" y="269" font-family="Inter, Segoe UI, sans-serif" font-size="12.5" fill="#475569">Validates &amp; tags prior records</text>
          <text x="792" y="287" font-family="Inter, Segoe UI, sans-serif" font-size="12.5" fill="#475569">with Source Hospital + Date</text>
          <rect x="792" y="298" width="84" height="19" rx="9" fill="#EEF2FF" stroke="#C7D2FE"/>
          <text x="834" y="311" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="10.5" font-weight="700" fill="#4338CA">IMPORTED</text>
        </g>

        <!-- Bridge arrow into Layer 3 EHR -->
        <path d="M901 326 L901 384 L732 384" fill="none" stroke="#4338CA" stroke-width="2.2" marker-end="url(#arrIndigo)"/>
        <rect x="780" y="395" width="188" height="24" rx="5" fill="#FFFFFF" stroke="#C7D2FE" stroke-width="1.2"/>
        <text x="874" y="411" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" fill="#4338CA" font-weight="700">Unified Patient Record</text>
      </svg>
    </div>
    <div class="arch-legend">
      <span><span class="legend-dot" style="background:#0B6E87;"></span>Primary In-House Hospital Cloud Flow</span>
      <span><span class="legend-dot" style="background:#4338CA;"></span>Inbound External Hospital Import (HL7/FHIR)</span>
      <span><span class="legend-dot" style="background:#B45309;"></span>Edge Rate Limit (3 RPM) &amp; RBAC Gate</span>
      <span><span class="legend-dot" style="background:#15803D;"></span>Replication &amp; Healthy Node</span>
    </div>`;
  }

  window.MedCloud.archDiagram = { NODES, renderSVG };
})();
