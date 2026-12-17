# Architecture: candidate identity across agentic hiring

Input draft author: Prasanna Bableshwar, Atlassian
Version: 0.3 input draft, 2026-12-17
Status: Draft input for discussion

Provenance: diagram form of the hiring use case presented to the AIIM
Community Group on Oct 29, 2026, and the Talent Lifecycle Graph reference
architecture settled Oct 18, 2026 (Layer 3 apps and AI agents, Layer 2
lifecycle graph, Layer 1 ingestion, governance plane cross-cutting).
Vendor names and product names from the field template are removed.
This version is vendor neutral.

```mermaid
flowchart TB
  subgraph L3["Layer 3: Apps and AI agents"]
    S["Sourcing agent"] --> SC["Screening agent"]
    SC --> SCH["Scheduling agent"]
    SCH --> BG["Background-check agent"]
  end
  subgraph L2["Layer 2: Lifecycle graph, nouns and verbs"]
    R["Recruit"] --> O["Onboard"] --> P["Perform"]
    P --> C["Compensate"] --> X["Offboard"] --> A["Alum"]
    ID["Identity record: candidate to employee to alum"]
  end
  subgraph L1["Layer 1: Ingestion, connector interface"]
    CON["Connectors: events and APIs"]
    REG["Registry: delegation, authority, policy version"]
    LED["Ledger plus trusted timestamp"]
  end
  subgraph G["Governance plane, cross-cutting"]
    GOV["Consent | Policy | Evals | Audit | Access"]
  end
  BG --> REC["Receiver decision"]
  REC -->|"record complete"| ALLOW["ALLOW"]
  REC -->|"record proves violation"| DENY["DENY"]
  REC -->|"fact cannot be established"| NE["NOT_EVALUABLE"]
  ALLOW --> CLOSE["Named person closes: accepted or rejected"]
  L3 --> L2 --> L1
  G -.-> L3
  G -.-> L2
  G -.-> L1
  REG --> REC
  LED --> REC
```

## Reading the diagram

- Continuity is the identity record in Layer 2. The person sourced must be
  bound to the person interviewed and the person background-checked.
- A hand-off carries delegation, scope, policy and expiry from the
  registry. A receiver that cannot see the delegation parent answers
  NOT_EVALUABLE. It does not guess.
- Requirement 4 sits in Layer 1: reconstruct the complete authorization
  state at a past date from the record alone. A signed receipt verifies
  signature and linkage. It does not prove that state. Indeterminate
  revocation is NOT_EVALUABLE, not DENY.
- Closure is separate from verification. ALLOW on verification with no
  named person closing is incomplete as a decision.
- Governance applies to all layers. Employment is high-risk under the
  EU AI Act. Ask every vendor: show the audit trail for one AI decision.
