# St. Jude Cloud Medical Center — Single-Hospital Cloud EHR/PHR

A runnable, demo-ready **Single-Hospital Cloud Healthcare Management System** featuring:
- **Public Single-Hospital Homepage** (strictly no cloud architecture or telemetry exposed publicly)
- **Strict 3-Role RBAC Isolation** (`403 Access Denied` + Audit Log on unauthorized access)
- **Live 3 Requests/Minute (3 RPM) Rate Limiting** (`HTTP 429` banner + countdown timer)
- **Clear Provenance Badges:** **`In-House`** (teal) vs **`Imported`** (indigo `#4F46E5`, with Source External Hospital Name + Import Date) across all 15 patients
- **Publication-Grade Interactive SVG Cloud Architecture Diagram** in the Admin Control Plane (5 aligned layers + inbound HL7/FHIR External Record Import Bridge)

## Demo Credentials (One-Click Auto-Fill in Login Hub)
| Role | IDs | Passwords |
| :--- | :--- | :--- |
| **Patient** | `PAT-1001` – `PAT-1015` | `Pat@1001` – `Pat@1015` |
| **Doctor** | `DOC-101` – `DOC-106` | `Doc@101` – `Doc@106` |
| **Admin** | `ADM-001` | `Admin@001` |

## How to Run
- **Node Server:** Run `node server.js` and open `http://localhost:8095`.
- **Direct Browser:** Double-click `run.bat` or open `index.html`.
