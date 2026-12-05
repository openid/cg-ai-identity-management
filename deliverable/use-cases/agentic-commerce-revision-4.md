# An agent buying from a merchant it has never used

**Revision 4 — proposed discussion text | 28 November 2026**

Discovery, admission, continuous authorization and verifiable evidence across trust domains.

**Baseline:** Revision 3, 26 November 2026, preserved as the repository baseline at [agentic-commerce.md](agentic-commerce.md). Contributors acknowledged in that revision: Tejaswi Suresh (consumer side), Francesco Marinoni Moretto (merchant side), Andrii Akhtanin (late approval, recovery and acceptance cases), and Staford Titus S. (the view afterwards). This revision builds on their work to address identified architectural seams and gaps without implying their endorsement of the proposed extensions.

**Reading guide:** The maps use short labels and separate concerns, inspired by Francesco Marinoni Moretto's [Agentic Standards Map][MAP]. They are original diagrams, not reproductions of his work. The proposed integrations are separate from the observations and implementation-neutral acceptance criteria. No new mandatory protocol stack is implied. Concrete runtime and product implementations (such as HOL CIGAR, AgentTrust TRACE, Mesh-LLM, and Mastercard Agent Pay) are cataloged in [Annex A](#annex-a-example-implementations-and-runtime-profiles), while detailed Community Group work item profiles (Admission Hooks H0–H6 and SSF continuous authorization profiles) are specified in [Annex B](#annex-b-community-group-work-items-and-interoperability-specifications).

---

## 1. Scope and change from Revision 3

Revision 3 identified foundational gaps in identity binding, delegated authority, cross-domain federation, interoperability, and lifecycle management. It established authority continuity evaluation as a candidate for retrospective mandate evaluation and retry correlation.

To allow clean repository diffing and clear attribution of proposals, Revision 3 is landed in the repository at [agentic-commerce.md](agentic-commerce.md). Revision 4 retains those foundations verbatim while addressing key architectural feedback:

1. **Authentication flexibility:** Consumer agent authentication is decoupled from Web Bot Auth; Agent Authentication (AAuth by Dick Hardt), Verifiable Credentials (W3C VC via OpenID4VP), and sender-constrained OAuth (DPoP/MTLS) are recognized as first-class client authentication alternatives.
2. **Merchant trustworthiness & non-delivery protection:** Distinguishes legal entity registration from business trustworthiness and accreditation, and addresses the risk of "paying and not receiving goods" by separating financial authorization from capture/settlement, introducing fulfillment evidence, conditional escrow, and carrier delivery attestations.
3. **NIST Principles & Out-of-Band Enforcement:** Aligns trust appraisal and authorization gating with NIST SP 800-207 Zero Trust Architecture (continuous verification, decoupled control and data planes) and NIST SP 800-218 (action provability and supply-chain integrity). Out-of-band enforcement gates irreversible financial dispatch independently of the agent's prompt stream.
4. **Persistent Checks vs. "Step-Up Hell":** Introduces machine-evaluable rule bounds and tolerance ranges in mandates. **Persistent checks** run continuously in the background (credential validity, merchant accreditation, prompt context provenance, and budget consumption) without interrupting the user. **Step-Up prompts** are reserved strictly for policy threshold breaches or anomalous risk events, eliminating notification fatigue.
5. **Agreed verbatim acceptance cases:** Retains Cases 1 to 7 in their exact, agreed wording from Revision 3, while analyzing their limitations and introducing modular enhancements (Cases 8 to 30).
6. **Implementation neutrality:** Keeps the main specification focused on open specifications and drafts (context provenance records, runtime trust records, evidence layers, and generic processor adapters), moving specific commercial and proprietary runtime implementations into [Annex A](#annex-a-example-implementations-and-runtime-profiles).
7. **Community Group work item separation:** Isolates admission hooks (H0–H6) and continuous authorization event profiles as standalone Community Group work item specifications in [Annex B](#annex-b-community-group-work-items-and-interoperability-specifications).
8. **SCITT-backed observer independence & Decision Records:** Resolves the operational bottleneck of third-party key management by anchoring witness observations and policy evaluations in **SCITT (RFC 9943)** transparency ledgers. Sets out an opinionated ecosystem rationale on immutable **Decision Records** in [Annex C](#annex-c-decision-records-in-agentic-commerce-ecosystem-rationale-and-opinionated-perspective).
9. **WebMCP alignment:** Integrates the proposed discovery, admission appraisal, out-of-band PEP enforcement, Decision Records, and SCITT transparency receipts with WebMCP (W3C Web Machine Learning CG draft) in [Annex D](#annex-d-alignment-with-webmcp-w3c-web-machine-learning-cg-draft).

### 1.1 Architectural Seams, Revision 3 Gaps, and NIST Principles

Revision 3 left five critical architectural seams unaddressed, leading to security vulnerabilities or consumer friction:

| Architectural Seam | Revision 3 Gap | NIST & Zero Trust Alignment | Proposed Seam Extension |
|---|---|---|---|
| **Identity & Delegated Authority Binding** | Transport key (Web Bot Auth) only identifies operator, not principal or mandate. | **NIST SP 800-63 / SP 800-207:** Cryptographic authenticator binding; strict linkage between client key, user delegation, and mandate constraints. | Bind operator key, human principal, and scoped mandate using Verifiable Credentials (OpenID4VP) or Agent Authentication (AAuth). |
| **Trust Appraisal & Out-of-Band Enforcement** | Enforcement relies on inline merchant/agent cooperation; verifier trust left undefined out-of-band. | **NIST SP 800-207:** Dynamic per-request policy evaluation; decoupled control plane (AuthZEN PDP/PEP) enforcing gates out-of-band at the irreversible boundary. | Out-of-band PEP fences dispatch against independent trust anchors, merchant accreditation registries, and live revocation status. |
| **Autonomous Rules vs. "Step-Up Hell"** | Any change requires human step-up, or else runs unverified, causing notification fatigue and rubber-stamping. | **NIST SP 800-63:** Risk-adaptive authentication; step-up reserved for high-impact threshold breaches; continuous background assurance for compliant actions. | Machine-evaluable tolerance rules (e.g. shipping variance bands). Persistent checks validate in the background; step-up occurs only on rule breach. |
| **Action Provability & Provenance** | Agent actions are self-asserted; no cryptographic link between prompt context, policy decision, and resulting effect. | **NIST SP 800-218 / NIST AI RMF:** Verifiable execution traces; tamper-evident action encapsulation; non-repudiable audit trails. | Encapsulate context provenance, active policy version, PDP verdict, and execution effect in signed Action Capsules for AuthZEN evaluation through Interops. |
| **Fulfillment & Financial Lifecycle** | Authorization treated as settlement; risk of paying and not receiving goods. | **NIST SP 800-207:** Least privilege and state verification; funds committed only upon verified state transition. | Decouple pre-authorization hold from capture/settlement; condition capture on verified carrier delivery attestations or escrow. |

```mermaid
mindmap
  root((Agentic commerce))
    Discover
      Resources
      Identities
      Trust anchors
      Merchant accreditation
    Admit
      Trust appraisal
      Capability checks
      Client authentication
      Out-of-band verification
    Authorize
      Rule-bounded mandate
      Tolerance bands
      Persistent checks
      Step-up on breach
      Pre-auth hold
    Execute
      Dispatch fencing
      Recovery & deduplication
      Fulfillment & capture
    Verify
      Verifiable action records
      Context provenance
      Authority continuity
      Delivery attestations
    Reevaluate
      Shared signals SSF
      Policy enforcement
```

---

## 2. Actors and use case

### First actor: the consumer (Tejaswi Suresh)

**As a** consumer,

**I need** to let a shopping agent buy from a merchant I have never used, within limits I set in advance, without giving the agent my card, my password or my merchant account,

**so that** the merchant can tell which agent is calling and on whose behalf, the payment side can check that the purchase is inside what I authorised, and I get a record of what was bought, from whom and why, that I can dispute if something goes wrong.

**For example,** I ask an agent to "buy running shoes in size 10 for under £120 from a shop that delivers by Friday". The agent finds three shops through their published agent profiles (for example a UCP business profile at `/.well-known/ucp`). It signs its HTTP requests with HTTP Message Signatures under Web Bot Auth, so each shop can look up the agent operator's key directory. At checkout it presents a mandate that says "this person, up to £120, running shoes, until Friday". Shipping raises the total from £118 to £126, so I am asked to approve revision R1 at £126. While I answer, the merchant issues R2 with a different total or payee. My approval of R1 covers R1 only, unless R2 stays within a range I explicitly allowed. One shop rejects the request, and the agent needs to know whether the problem was its signature, its key or the mandate, so it can tell me.

### Second actor: the merchant the agent has never used (Francesco Marinoni Moretto)

**As a** merchant,

**I need** a buyer's agent that has never dealt with me to be able to check, before it pays, which legal entity stands behind my shop and that the checkout it is talking to speaks for that entity,

**so that** the agent can tell me apart from a look-alike shop, the payment side knows who it is paying, and the record of the purchase names the right business if the buyer disputes it later.

**For example,** two of the three shops the agent finds sell the same shoes at the same price. One is shop.example, run by a registered company; the other copies its catalogue under a similar domain. Both publish a UCP business profile with signing keys and sign their checkout responses, as UCP recommends. Before presenting the mandate, the agent needs to know that shop.example is operated by that company, and that the key signing the checkout belongs to it and not only to whoever controls the domain today. After the purchase, the buyer's record should hold which merchant entity and which checkout agent were involved, who was paid and in what role, and when the agent's authority ended.

### 2.1 Consumer Agent Authentication Alternatives
The shopping agent authenticates to the merchant using transport and application-level mechanisms appropriate for open commerce: HTTP Message Signatures (e.g. Web Bot Auth), Agent Authentication (AAuth by Dick Hardt), Verifiable Credentials (W3C VC via OpenID4VP), or sender-constrained OAuth tokens (DPoP/MTLS). The use case does not mandate Web Bot Auth as the sole authentication mechanism; consumer agent authentication and delegation may be established via any accepted credential or token proof without requiring bilateral workload federation.

### 2.2 Merchant Trustworthiness and Accreditation
The buyer agent must distinguish mere domain control from verified legal identity, and further assess whether the merchant seller is trustworthy. While a look-alike shop may present a valid domain signature or corporate registration, the buyer agent appraises merchant accreditation, trust registry standing, and payee role before checkout to avoid fraudulent counterparties.

### 2.3 Persistent Checks vs. "Step-Up Hell": Rule-Validated Autonomous Execution
In open commerce, requiring a human consumer to confirm every minor revision, shipping adjustment, or intermediate API call creates severe notification fatigue ("Step-Up Hell"), leading users to blindly rubber-stamp prompts or abandon autonomous agents altogether. 

To eliminate fatigue while preserving strict security:
1. **Rule-Bounded Mandate:** The consumer establishes machine-evaluable rules and tolerance bands upfront in the mandate (e.g., "buy running shoes size 10 up to £120, permit shipping variance up to £126 (R1), require delivery by Friday, and restrict payee to accredited shop entity or licensed merchant-of-record").
2. **Persistent Background Checks:** As long as execution remains within the authorized rule boundaries, the agent, verifier, and PEP conduct continuous, persistent checks in the background (verifying credential freshness, merchant accreditation, prompt context provenance, and budget consumption). The consumer is **not** interrupted.
3. **Step-Up Prompt Reservation:** A human step-up prompt (e.g., via OpenID CIBA or WebAuthn/FIDO2 passkey over a decoupled, secure channel) is triggered **only** when a hard rule or risk threshold is breached:
   - Total amount exceeds the pre-authorized tolerance band (e.g., revision R2 at £135).
   - Material terms change unpredictably (e.g., merchant substitutes an unknown payee or alters the item SKU).
   - An asynchronous risk signal is received (e.g., SSF credential revocation or merchant accreditation suspension).

### 2.4 Payment Initiation, Fulfillment, and Non-Delivery Risk
The merchant owns payment initiation through its payment orchestration service and contracted payment processor or PSP. The shopping agent submits authorized checkout instructions, not a direct card-network transaction. Crucially, paying must not result in unfulfilled orders without consumer recourse:
1. **Authorization vs. Capture:** In card and account rails, financial authorization (placing a hold on funds) is separated from capture and settlement. An initial authorization verifies available funds without immediate irreversible transfer.
2. **Fulfillment Gate:** Full financial capture is conditioned upon verified merchant fulfillment (e.g., carrier tracking creation or dispatch attestation), or managed via conditional escrow.
3. **Dispute Evidence & Adjudication:** If goods are never dispatched or delivered, or if unauthorized terms are charged, the consumer and their bank submit the witnessed action records to an independent Adjudicator (e.g., issuer bank, payment rail dispute engine, or legal arbiter). The Adjudicator cryptographically evaluates the chained action records (mandate bounds, pre-dispatch PEP decision, processor transaction ID, and independent carrier delivery attestation) to resolve the dispute deterministically without subjective friction.

### 2.5 Multi-Domain Operational Baseline (No Bilateral Workload Federation)
The consumer, shopping agent, merchant, checkout agent, processor/PSP, acquirer, payment network or alternative rail, carrier/fulfillment service, issuer, and mandate issuer operate across distinct administrative domains. An independent witness or evaluator can provide evidence; a judge/auditor can assess it afterwards. Direct consumer–merchant workload federation is not a feasible baseline for open retail commerce. SPIFFE federation and WIMSE are excluded from the cross-domain trust path; deployments may use workload identity internally without exposing it as a prerequisite for consumers.

---

## 3. Discovery and trust establishment

```mermaid
mindmap
  root((Discovery))
    Resources
      Resource descriptors
      Published agent profiles
      Tool and agent interfaces
    Identity & Authentication
      Client & operator keys
      Principal delegation
      Credential & token proofs
      Merchant legal identity
      Checkout agent identity
      Payee & role binding
    Trust anchors
      Mandate issuer authorities
      Credential issuer keys
      Merchant accreditation registries
      Federation trust roots
      Status & revocation endpoints
    Trust evidence
      Publisher manifests
      Capability integrity
      Attestation references
      Evidence commitments
```

Resource discovery mechanisms (such as Agent Resource Discovery [ARD-A] [ARD-D] or published agent profiles like UCP [UCP]) describe and resolve agent resources, tools, and endpoints. Discovery alone does not establish legal accreditation or grant authority to spend. A publisher signature proves origin or hosting claims, but does not grant cross-domain transaction authority. 

Transport-level HTTP Message Signatures (e.g., Web Bot Auth [WBA]) authenticate request signing and identify the agent operator's key directory, but do not automatically establish the human principal's identity or transaction mandate. Alternatively, agent-to-resource authentication protocols (such as Agent Authentication / AAuth by Dick Hardt [AAUTH]) or verifiable credential presentations (such as W3C Verifiable Credentials via OpenID4VP [VC] [VP]) allow the client agent to authenticate and present scoped delegations directly.

For an unfamiliar merchant, the relying party needs verifiable relationships between its DNS domain, legal entity, checkout workload identity, actual payee plus payee role, and accreditation status. A marketplace or facilitator may legitimately receive payment on behalf of another entity. Authoritative legal entity registries (e.g., GLEIF), merchant identity assertions [MIA], DNS-based naming [DNSID], and independent verifiable credentials [VC] serve as complementary mechanisms accessed via replaceable verification adapters.

**Proposed architectural seam:** discover issuer, publisher, and accreditation trust anchors with authenticated provenance, rotation, and status; resolve capability descriptors; request an admission pack containing scoped identity claims, signed skills or capability digests, attestation references, and evidence commitments. Validate the target origin independently. An evidence commitment is a locator/integrity binding, not evidence of good behavior by itself.

### 3.1 Credential-based trust without bilateral federation

Use independently verifiable claims and transaction-scoped authorization instead of exchanging workload trust bundles between consumers and merchants. No shared identity provider or bilateral federation is required, but each verifier must have a policy for acceptable issuers, credentials, and trust anchors. Discovery alone does not make an issuer trusted.

| Functional Role / Capability | Representative Open Standards & Drafts | Status / Responsibility |
|---|---|---|
| Portable Legal & Role Credentials | W3C VC Data Model 2.0 [VC], OpenID4VCI [VCI] | Issuing and holding portable claims for merchant legal identity, checkout authority, agent operator, accreditation, and delegated roles |
| Client Credential Presentation | OpenID4VP [VP] | Presenting and verifying requested claims, cryptographic holder binding, and replay protection |
| Consumer Authentication & Step-Up | OpenID Connect [OIDC], OpenID CIBA [CIBA] | Direct or decoupled human authentication when step-up approval is required |
| Ecosystem Federation Discovery | OpenID Federation [FED] | Optional metadata and trust-chain discovery where a governed multilateral ecosystem exists |
| Agent Authentication & Token Delegation | Agent Authentication (AAuth) [AAUTH], OAuth RAR [RAR], DPoP [DPOP] | Agent-to-resource authentication, sender-constrained tokens, and structured authorization |
| Policy Decision Interface | AuthZEN [AUTHZEN], AuthZEN Approval Profile [APPROVAL] | Implementation-neutral policy evaluation and request approval interface |
| Commerce Mandates & Payment Consent | AP2 [AP2-1]..[AP2-5], Verifiable Intent [VI] | Digital mandate specifications, cart/checkout revision binding, and payee naming |
| Cross-Domain Event Sharing | Shared Signals Framework (SSF) [SSF], CAEP [CAEP], RISC [RISC] | Standardized security, status, and risk event distribution between authorized participants |

Two complementary client paths are supported:
1. **Verifiable credential presentation:** Portable identity, accreditation, and role claims presented via verifiable presentations, combined with token-based authorization where supported.
2. **Signed agent requests:** Signed requests with resource-defined authorization, optionally backed by verifiable credentials.

Neither requires the merchant to federate with the consumer's workload domain. Neither a credential nor an identity token alone grants purchase authority. A protected commerce mandate binds material purchase terms; resource authorization is not itself a payment mandate.

```mermaid
flowchart LR
  I[Trusted credential & accreditation issuers] -->|Credential issuance| C[Consumer / agent wallet]
  I -->|Credential issuance| M[Merchant credential holder]
  C -->|Verifiable presentation or token proof| V[Merchant admission verifier]
  M -->|Verifiable assertions & accreditation| B[Buyer admission verifier]
  B --> A[Buyer admission policy]
  V --> Z[Merchant admission policy]
  C -->|Scoped access proof| Z
  Z --> P[Mandate evaluation & dispatch gate]
  A --> P
  P --> E[Verifiable evidence layer]
  E --> S[Signal distribution & event sharing]
  S --> Z
```

Credential verification checks accepted issuer, signature, schema, expiry, status, audience/nonce, and proof of possession where the chosen format requires it. Presented claims are bound to the actual request signer, principal, resource, mandate, and checkout revision through an explicit integration profile. Credential status and mandate status are separate checks.

---

## 4. Admission and current authorization

```mermaid
mindmap
  root((Admission))
    Inputs
      Trust manifests
      Attestation statements
      Capability digests
      Accreditation proofs
      Evidence references
    Appraisal
      Identity & role binding
      Freshness & validity
      Trust policy
    Decision
      Authorization PDP
      Admit or deny
      Request evidence
    Enforcement
      Admission PEP
      Current mandate gate
      Pre-dispatch fence
    Record
      Policy version
      Decision scope
      Signed decision evidence
```

The admission service appraises the admission pack under local trust policy, applying conceptual models such as RATS appraisal [RATS]. An implementation-neutral Policy Decision Point (PDP, e.g., AuthZEN [AUTHZEN]) provides the decision interface, while Policy Enforcement Points (PEPs) enforce decisions at resource, checkout, and dispatch boundaries [APPROVAL]. Neither an admitted resource nor a preserved historical continuity verdict confers transaction consent.

### 4.1 NIST Zero Trust Principles & Out-of-Band Enforcement

The admission and authorization plane implements core tenets of **NIST SP 800-207 (Zero Trust Architecture)**:
1. **Continuous Dynamic Verification:** No ambient trust is conferred by network origin or DNS ownership. Every checkout interaction is individually evaluated under active policy rules.
2. **Decoupled Control and Data Planes:** The agent execution stream (data plane) is separated from the policy decision and enforcement points (control plane). Policy evaluation does not rely on inline agent honesty or unverified prompt content.
3. **Out-of-Band (OOB) Enforcement:** The Policy Enforcement Point (PEP) operates at the irreversible financial and resource dispatch boundary. It validates credentials, issuer trust anchors, merchant accreditation, and live revocation status out-of-band.
4. **Fencing Prompt Injection and Agent Manipulation:** Because the PEP validates cryptographic signatures, mandate hashes, and PDP decisions out-of-band against the exact HTTP payload, a compromised or hallucinating agent cannot induce unauthorized financial dispatch.

```mermaid
flowchart LR
  subgraph Data_Plane[Data & Interaction Plane]
    A[Shopping Agent] -->|Checkout request| M[Merchant Checkout]
  end
  subgraph Control_Plane[Control Plane - Out-of-Band Enforcement]
    M -->|Intercept before submission| PEP[Merchant Dispatch PEP]
    PEP -->|Evaluate request against mandate| PDP[AuthZEN PDP]
    PDP -->|Query trust & accreditation OOB| TA[Trust Registries & Status Endpoints]
    PDP -->|Verify context provenance OOB| CP[Context Provenance Graph]
    PDP -->>|Signed Permit or Deny| PEP
  end
  PEP -->|Permitted: Submit payment| PSP[Payment Processor]
  PEP -->>|Denied: Refuse dispatch| M
```

### 4.2 Core Architectural Invariants
1. **Peer & Capability Appraisal:** Before presenting payment mandates, the shopping agent appraises the merchant's descriptor, legal entity registration, accreditation, and endpoint bindings. Reciprocally, the merchant verifies the client's identity assertions or tokens.
2. **Current Mandate Evaluation:** At checkout, the PDP evaluates whether the presented mandate remains within valid limits, covers the exact material terms and payee role, and has not been revoked.
3. **Pre-Dispatch Fencing:** Fencing the irreversible boundary with a fresh decision prevents races between asynchronous revocation and financial submission.

> [!NOTE]
> The detailed taxonomy of admission hooks (H0 Discovery appraisal to H6 After execution) and their formal interface contracts are defined as a Community Group work item in [Annex B.1](#b1-admission-hooks-specification-work-item-p1).

---

## 5. Mandates, execution and recovery

```mermaid
mindmap
  root((Transaction authority))
    Mandate
      Amount & category
      Merchant & payee role
      Expiry & constraints
      Tolerance rules
    Approval
      Revision R1
      Changed revision R2
      Explicit allowed range
    Dispatch
      Current PDP decision
      Exact request binding
      Revocation fence
      Persistent background checks
    Fulfillment
      Two-phase authorization hold
      Carrier attestation
      Dispute evidence
    Recovery
      Stable purchase ID
      Distinct attempt IDs
      Carried unknown state
      Independent reconciliation
```

Commerce Mandate and Payment Consent protocols (such as AP2 [AP2-1]..[AP2-5] or Verifiable Intent [VI]) specify checkout and payment mandate verification, constraint checks, and receipt binding. Adapters preserve native mandate schemas, checkout hashes, and payee roles without hardcoding vendor-specific structures. Candidate authorization building blocks (such as Agent Authentication [AAUTH], Verifiable Intent [VI], and policy approval profiles [APPROVAL]) map into these execution bindings.

Commercial payment network integrations and tokenized machine-driven payment frameworks may operate behind the merchant processor adapter boundary (see [Annex A.4](#a4-commercial-network-and-payment-frameworks)). Neither is required for open mandate, evidence, or continuous authorization interoperability; the payment adapter must preserve native authorization, transaction, and settlement references without asserting unsupported cross-protocol bindings.

### Execution Binding and Financial Stages
Proposed execution binding: commit to the native mandate digest, approved revision/material terms, principal and agent identities, endpoint, amount, currency, payee role, request digest, purchase/attempt IDs, and decision references.

To address the risk of paying and not receiving goods, the execution plane supports a two-phase financial lifecycle:
1. **Pre-Authorization Hold:** The payment processor verifies available funds and places a hold. Funds are not yet transferred to the merchant.
2. **Fulfillment Attestation:** The merchant records signed fulfillment evidence (e.g., carrier pickup attestation or delivery manifest).
3. **Capture and Settlement:** The merchant submits the capture request against the pre-authorization, referencing the fulfillment evidence. If fulfillment fails or times out, the authorization expires or is voided without loss to the buyer.

### Recovery Invariants
Sequencing and receipt binding tied to a single closed mandate do not distinguish multiple presentations of the same mandate or resolve a different attempt. An error receipt is not proof of refusal before dispatch. Idempotent transport retransmission is distinct from a new financial attempt. Use durable state even when execution services are stateless. Fresh authorization does not resolve unknown effects; verified reconciliation or reliable deduplication may permit safe continuation. Unrelated purchases remain independently eligible.

---

## 6. Evidence layer and continuous evaluation

```mermaid
mindmap
  root((Evidence))
    Runtime Context
      Context provenance graphs
      Runtime trust records
      Trace correlation
    Action Records
      Verifiable action capsules
      Witness statements
      Policy decisions
    Evidence Store
      Verifiable evidence repository
      Typed links
      Transparency logs
    Observed Facts
      Mandate receipts
      Payment provider records
      Carrier delivery attestations
    Evaluation
      Authority continuity evaluation
      Preserved
      Violated
      Unresolved
```

### 6.1 Action Provability under NIST SP 800-207 & SP 800-218

To satisfy the verification and audit requirements of **NIST SP 800-207** and **NIST SP 800-218 (Secure Software Development Framework)**, every agent action that incurs authority, financial commitment, or data disclosure must be cryptographically provable across four dimensions:
1. **Input & Context Binding:** Cryptographic hash of the governed context provenance graph, ensuring the prompt context and input parameters were not tampered with.
2. **Authority Binding:** Digest of the active purchase mandate, approved revision terms, and active policy rules.
3. **Decision Binding:** Signed verdict from the Authorization PDP (AuthZEN), proving that the policy permitted the action under the specified context.
4. **Effect & Fulfillment Binding:** Native payment pre-authorization ID, signed processor response, carrier pickup attestation, and settlement record.

These four dimensions are encapsulated into a signed **Verifiable Action Record** (such as an action envelope or capsule, see Annex A.5). Optional registration in a transparency ledger (e.g., SCITT [SCITT]) provides immutable timestamped non-repudiation.

```mermaid
flowchart TD
  subgraph PROVABLE_ACTION[Provable Action Record]
    direction TB
    CTX[Context Provenance Digest]
    AUTH[Mandate & Policy Digest]
    DEC[Signed PDP Decision]
    EFF[Native Financial & Delivery Effect]
    CTX --- AUTH
    AUTH --- DEC
    DEC --- EFF
  end
  PROVABLE_ACTION -->|Register| SCITT[SCITT Transparency Ledger]
  PROVABLE_ACTION -->|Evaluate| EVAL[Authority Continuity Evaluation]
  EVAL -->|Verifiable Verdict| JUDGE[Dispute Arbiter / Bank]
```

### 6.2 Authority Continuity Evaluation
Authority continuity evaluation protocols evaluate whether delegated authority was maintained across invocation and effect evidence (candidate specifications and profiles are detailed in Annex A and B). Use operation correlation, signed call statements, role-specific evidence, and portable verdicts. An adapter verifies each native format before mapping claims into the evaluation engine.

Crucially, **observer independence** is evaluated by the *operator that controls the cryptographic signing key*, not by host, virtual machine, or network boundary. If an observer is operated by the merchant or the buyer, its signature represents unilateral evidence regardless of whether it executes within an isolated container or behind an independent interface.

However, requiring every participating third party across the commerce ecosystem (such as merchant checkouts, payment aggregators, shipping carriers, or dispute handlers) to issue, distribute, and maintain bespoke bilateral public-key infrastructure for independent witness attestations introduces severe implementation complexity and operational friction.

To resolve this complexity without sacrificing zero-trust independence, the architecture utilizes **SCITT (Supply Chain Integrity, Transparency, and Trust - RFC 9943)** as the decentralized, independent notary plane. Rather than negotiating bilateral signing keys with every external observer, participating actors submit signed action records and effect statements to an independent SCITT transparency service. The transparency service counter-signs the claim, registers it into an immutable append-only transparency ledger, and returns a cryptographic **SCITT receipt** (containing a Merkle inclusion proof and transparency service signature).

The SCITT receipt provides third-party observer independence out-of-the-box:
1. **Universal Non-Repudiation:** Cryptographically proves that an action or observation existed at a specific time and has not been backdated, modified, or suppressed.
2. **Simplified Trust Anchoring:** Shifts trust verification from hundreds of bespoke participant keys to a small set of well-governed transparency ledger trust anchors.
3. **Adjudication Feasibility:** Allows any Adjudicator, bank, or merchant to verify observed financial and fulfillment facts offline using standard transparency receipts, without needing prior federation or custom key discovery protocols.

In the mapping table below, an "independent effect observation" is established either via an attestation signed under an externally controlled third-party key or via an immutable SCITT transparency receipt.

Evaluation results yield three discrete verdicts: *preserved*, *violated*, or *unresolved*. Insufficient evidence is never treated as success. Financial and fulfillment outcomes remain separately sourced and independently attested.

| Concern | Evidence required |
|---|---|
| Delegation & scope | Principal identity, mandate, delegation chain, amount, items, merchant, payee role |
| Approval binding | Exact material terms, revision hash, or explicitly authorized range |
| Current authority | Revocation status, policy decision, dispatch ordering |
| Context integrity | Verified context provenance records, signed capability and policy versions |
| Enforcement consistency | Call statement, PEP decision, independent effect observation |
| Evidence sufficiency | Verified signatures, signer roles, completeness, and freshness |
| Fulfillment & delivery | Carrier dispatch attestation, delivery witness record, or capture reference |
| Recovery continuity | Stable purchase/operation binding, distinct attempts, carried unresolved state |

---

## 7. Continuous control via signal distribution

```mermaid
mindmap
  root((Continuous control))
    Sources
      Mandate issuer
      Runtime witnesses
      Payment provider
      Carrier & logistics
      Continuity evaluator
    Signals
      Security Event Tokens SET
      Cross-domain event streams
      Commerce profile
    Policy
      Issuer verification
      Operation correlation
      Authorization PDP
    Enforcement
      Enforcement PEP
      Step-up authentication
      Scoped hold
    Feedback
      Decision records
      Action capsules
      Continuity reevaluation
```

Cross-domain security event sharing protocols (such as SSF [SSF], CAEP [CAEP], and RISC [RISC]) distribute standardized security and risk events across administrative domains [SET]. Reuse existing event types where semantics match. 

The evidence-informed control loop allows verified findings (e.g., mandate revocation, continuity violation, payment outcome resolution, or fulfillment failure) to trigger scoped policy reevaluation at Authorization PDP instances without issuing blanket revocation commands. Receivers validate event issuer, audience, signature, event authorization, replay state, scope, and evidence references before acting.

To prevent relying parties from having to blindly trust event transmitters, continuous authority events adhere to two strict cryptographic auditability rules:
1. **Signed Verdict Digest Binding:** Every authority continuity event (`.../authority-continuity-*`) MUST carry the cryptographic digest of the signed evaluation verdict record (e.g., a signed in-toto statement or verifiable action statement). A subscriber that receives a continuity event can fetch the full verdict from the evidence repository and verify the evaluator's signature offline before taking any protective policy actions.
2. **Explicit Evidence Gap Enumeration:** An `.../authority-continuity-unresolved` event MUST carry a `gaps` field listing which expected evidence records are missing or delayed (e.g., `gaps: ["payment-receipt"]` or `gaps: ["carrier-pickup-attestation"]`). Carrying explicit gaps informs the receiver whether to hold execution (waiting for a delayed downstream record) or request the specific missing evidence, rather than forcing a blind re-evaluation of the entire transaction bundle.

> [!NOTE]
> The formal event profile schema, illustrative event types, and supersession rules for continuous authorization are specified as a Community Group work item in [Annex B.2](#b2-evidence-informed-continuous-authorization-work-item-p4).

---

## 8. Cross-domain composition and component interactions

```mermaid
flowchart TD
  D[Resource discovery service] --> A[Admission appraisal and PEP]
  A --> M[Mandate authorization and scoped access]
  M --> G[Current pre-dispatch check]
  G --> X[Merchant payment orchestration]
  X --> PR[Payment processor or PSP]
  PR --> RL[Payment network or rail]
  RL --> IS[Issuer or payer institution]
  X --> CR[Carrier / fulfillment service]
  PR --> F[Independent financial observations]
  RL --> F
  CR --> K[Fulfillment & delivery evidence]
  A --> E[Verifiable evidence layer]
  M --> E
  G --> E
  X --> E
  C[Context provenance & runtime trust] --> E
  F --> E
  K --> E
  E --> V[Authority continuity evaluation]
  V --> S[Signal distribution & event sharing]
  S --> P[Authorization PDP]
  P --> A
  P --> G
  V --> J[Independent verifier or judge]
  E --> J
```

The feedback path informs future decisions; it cannot undo a completed financial effect. After dispatch, use reconciliation and, where appropriate, authorized compensation, dispute, or chargeback processes. Evidence is captured throughout, not only after payment.

### 8.1 Layered component architecture

| Layer | Functional Components | Consumes | Produces / Interacts With |
|---|---|---|---|
| L1 Interaction | Consumer, shopping agent, merchant checkout agent, approval UI | Intent, catalog, material terms | Purchase identity, approval request, checkout revision |
| L2 Discovery and identity | Resource discovery service, profile registries, transport request signatures, verifiable credentials, agent authentication, accreditation verifier | Resource query, profiles, signatures, trust anchors | Resource descriptor, verified claims, evidence references to L3 |
| L3 Admission and authorization | Trust appraisal service, attestation verifier, admission hooks, mandate authorization, authorization PDP, enforcement PEPs | L2 claims, mandates, status, policy and evidence findings | Scoped decision and authorization binding to L4; decision evidence to L5 |
| L4 Runtime and payment | Agent execution harness, operation store, merchant payment orchestration, processor adapter, payment rail, carrier fulfillment | Current decision, exact request, approved terms | Pre-auth, dispatch or refusal; fulfillment attestations, provider references to L5 |
| L5 Evidence and evaluation | Context provenance records, runtime trust records, telemetry, action capsules, evidence repository, transparency ledger, continuity evaluator | Native claims, context provenance, calls, decisions, financial and delivery facts | Verified evidence graph, continuity verdict, transparency receipts to L6 and independent verifier |
| L6 Continuous trust and control | Signal distribution service, event validation, policy information point, authorization PDP / PEP | Status changes, verified findings, delivery failure, and operation scope | Updated policy context, readmission, step-up, scoped hold or denial at L3/L4 |
| L7 Assurance and dispute | Adjudicator, independent verifier, arbitration engine, judge / auditor | Evidence package of witnessed action records, native financial records, carrier delivery attestations, historical validation material | Adjudication verdict, chargeback/dispute resolution, reconciliation, non-repudiation assessment |

### 8.2 Component interactions by plane

```mermaid
flowchart TB
  subgraph TX[Transaction plane]
    direction TB
    U[Consumer] --> AG[Shopping agent]
    AG --> DISC[Resource discovery service]
    DISC --> ID[Identity & accreditation verification]
    ID --> AD[Admission PEP]
    AD --> MAN[Mandate & scoped access proof]
    MAN --> GATE[Pre-dispatch PEP]
    GATE --> MER[Merchant checkout service]
    MER --> MP[Merchant payment orchestration]
    MP --> MPEP[Merchant dispatch PEP]
    MPEP --> PA[Processor adapter]
    PA --> PSP[Payment processor or PSP]
    PSP --> ACQ[Acquirer or sponsor]
    ACQ --> NET[Payment network or rail]
    NET --> BANK[Issuer]
    PSP --> ALT[Alternative bank or wallet rail]
    ALT --> PI[Payer institution]
    MER --> SHIP[Carrier fulfillment]
    ACQ --> SETT[Clearing and settlement]
  end
  subgraph CT[Control plane]
    direction TB
    ISS[Mandate, trust status, and carrier sources] --> SSF[Signal distribution service]
    SSF --> PIP[Verified policy context]
    PIP --> PDP[Authorization PDP]
  end
  PDP -->|Admission decision| AD
  PDP -->|Current checkout decision| GATE
  PDP -->|Merchant local current decision| MPEP
  subgraph EV[Evidence plane]
    direction TB
    CIG[Context provenance records] --> ACT[Action records & evidence adapters]
    TR[Runtime trust records & telemetry] --> ACT
    SHIP -->|Carrier delivery attestation| ACT
    ACT --> BOOK[Evidence repository]
    BOOK --> CONT[Continuity evaluator]
    BOOK --> SCITT[Transparency ledger]
    CONT --> J[Independent verifier]
  end
  AD -->|Appraisal evidence| ACT
  GATE -->|Decision and call evidence| ACT
  MPEP -->|Dispatch or refusal evidence| ACT
  PSP -->|Processor evidence| BOOK
  BANK -->|Issuer evidence if available| BOOK
  SETT -->|Settlement evidence| BOOK
  CONT -->|Scoped verified finding| SSF
```

The merchant payment adapter invokes its contracted processor or PSP. Commercial network frameworks and proprietary agentic payment services operate behind that boundary as optional integrations (see [Annex A.4](#a4-commercial-network-and-payment-frameworks)). Neither external service belongs in the open protocol core.

### 8.3 Discovery-to-dispatch interaction

```mermaid
sequenceDiagram
  participant A as Shopping agent
  participant D as Resource discovery service
  participant T as Trust & accreditation verifier
  participant P as Admission & dispatch PEP
  participant Z as Authorization PDP
  participant M as Merchant checkout service
  participant G as Merchant dispatch PEP
  participant F as Payment processor or PSP
  participant N as Payment network or alternative rail
  participant I as Issuer or payer institution
  participant E as Verifiable evidence layer
  A->>D: Discover resource and trust references
  D-->>A: Descriptor and manifest
  A->>T: Verify merchant credentials, accreditation and admission pack
  Note over A,T: OpenID4VP or verified assertions, no bilateral workload federation
  T-->>A: Scoped verified claims
  A->>P: Request admission with scoped credential or token proof
  P->>Z: Evaluate resource, accreditation and claims
  Z-->>P: Decision and validity
  P->>E: Record admission decision
  P-->>A: Admission result
  A->>M: Obtain checkout terms
  M-->>A: Revision and payee details
  Note over A: Obtain approval if required and bind mandate
  A->>P: Present purchase mandate and exact authenticated request
  P->>Z: Evaluate current authority and attempt state
  Z-->>P: Permit or deny
  P->>E: Record decision and request binding
  alt Permitted and current at dispatch boundary
    P->>M: Release bound payment request
    M->>G: Submit exact processor request and attempt ID
    G->>Z: Merchant local current policy and mandate check
    Z-->>G: Permit or deny
    alt Merchant dispatch permitted
      G->>F: Merchant submits pre-authorization through processor adapter
      F->>N: Route financial authorization
      N->>I: Request issuer or payer authorization
      I-->>N: Financial authorization hold
      N-->>F: Authorization response
      F-->>M: Native authorization hold response
      F-->>E: Pre-auth evidence via verified retrieval or delivery
      M-->>A: Order accepted pending fulfillment
    else Merchant dispatch denied
      G->>E: Record refusal scoped to attempt
      G-->>M: Refusal before dispatch
      M-->>A: Refusal receipt
    end
  else Denied or stale
    P-->>A: Refusal before dispatch
    P->>E: Record verified refusal
  end
```

### 8.4 Evidence and continuous feedback interaction

```mermaid
sequenceDiagram
  participant R as Runtime context provenance
  participant W as Runtime attestation and witnesses
  participant B as Evidence repository
  participant M as Continuity evaluator
  participant S as Event sharing service
  participant P as Authorization PDP
  R->>B: Commit context provenance and call records
  W->>B: Commit runtime trust records and carrier attestations
  B->>M: Supply evidence graph for attempt
  M->>M: Evaluate authority continuity and fulfillment
  alt Continuity preserved
    M->>B: Record preserved verdict
    M->>S: Emit authority-continuity-preserved
  else Continuity violated or unfulfilled
    M->>B: Record violated verdict
    M->>S: Emit authority-continuity-violated
    S->>P: Transmit scoped event
    P->>P: Update policy context for attempt
  end
```

---

## 9. Recovery and dispute handling

```mermaid
flowchart TD
  P[Purchase P] --> A[Attempt A dispatched]
  A --> U[Response lost - A unknown]
  U --> B[Fresh approval for attempt B]
  B --> R[B refused before dispatch]
  R --> K[A remains unknown - B refused]
  K --> I[Independent evidence for A]
  I --> V[Reevaluate purchase and continuity]
  Q[Unrelated purchase Q] --> Z[Independent authorization and execution]
```

The judge, auditor, or payment rail adjudicator verifies native evidence, authority, identity, policy, delivery attestations, and independently observed financial effects. Legal liability depends on applicable agreements and law, not on the mere presence of a signed record.

| Dimension | Illustrative States |
|---|---|
| Authority compliance | Within mandate; outside mandate; not established |
| Attempt execution | Not dispatched; refused before dispatch; dispatched; confirmed success/failure; unknown |
| Financial outcome | Not charged; authorized hold; captured; settled; reversed/refunded; unknown |
| Fulfillment outcome | Unfulfilled; dispatched; delivered; returned; lost/failed; unknown |
| Continuity evaluation | Preserved; violated; unresolved |

These are independent dimensions. A payment may be authorized within scope but financially unresolved; a verified charge alone does not establish fulfillment; and a merchant-only amount does not establish the independently observed charge.

### 9.1 Adjudication of Witnessed Agentic Actions via Verifiable Action Records

In open agentic commerce, resolving disputes—such as non-delivery, overcharges, unauthorized terms revisions, or friendly fraud—requires moving away from conflicting subjective assertions to deterministic, cryptographic verification. An **Adjudicator** (e.g., an issuer bank dispute platform, payment network arbitration engine, automated dispute contract, or judicial auditor) evaluates the dispute by validating the chained, witnessed **Action Records** generated during the transaction lifecycle (candidate encapsulation formats like Action Capsules are detailed in Annex A.5).

#### 1. The Witnessed Action Record Chain
Rather than relying on post-hoc self-reported logs, the Adjudicator inspects an **Evidence Package** composed of discrete, cryptographically signed action records witnessed by independent domain actors:
* **`Record-Mandate` (Witnessed by Consumer / Wallet):** Contains the cryptographic commitment to the original mandate, allowed budget, pre-authorized tolerance bands, and approved revision terms (e.g., R1 at £126).
* **`Record-Decision` (Witnessed by Authorization PDP):** Attests that the requested checkout terms complied with the mandate rules and active policy.
* **`Record-Dispatch` (Witnessed by Merchant Dispatch PEP):** Binds the exact HTTP request digest, processor payload, and attempt ID intercepted at the dispatch boundary fence.
* **`Record-Payment` (Witnessed by Payment Processor / PSP):** Confirms the native payment reference, pre-authorization hold timestamp, capture leg, and actual payee account.
* **`Record-Fulfillment` (Witnessed by Independent Carrier / Logistics):** Contains the signed carrier tracking reference, dispatch manifest, physical pickup attestation, or delivery signature.

#### 2. The Adjudication Workflow
The Adjudicator executes continuity evaluation rules over the linked action record graph to resolve claims deterministically:

```mermaid
sequenceDiagram
  participant C as Consumer / Buyer Bank
  participant ADJ as Dispute Adjudicator
  participant EB as Evidence Repository (Witnessed Action Records)
  participant CONT as Continuity Evaluation Engine
  participant M as Merchant / Processor
  participant CR as Carrier / Logistics Witness
  C->>ADJ: File dispute (e.g. Non-delivery of running shoes)
  ADJ->>EB: Retrieve witnessed Action Records
  EB-->>ADJ: Return Record-Mandate, Record-Decision, Record-Dispatch, Record-Payment
  ADJ->>M: Request fulfillment evidence for attempt
  alt Merchant provides carrier attestation
    M->>CR: Request delivery attestation
    CR-->>ADJ: Signed Record-Fulfillment (carrier pickup & tracking proof)
    ADJ->>CONT: Evaluate full action record chain
    CONT-->>ADJ: Verdict - Authority & fulfillment verified
    ADJ-->>C: Dispute Overruled (Delivery witnessed, charge valid)
  else Fulfillment absent or unverified
    ADJ->>CONT: Evaluate available action record chain
    CONT-->>ADJ: Verdict - Authority unfulfilled (capture without delivery)
    ADJ-->>C: Dispute Sustained (Chargeback authorized)
    ADJ->>M: Issue reversal & debit merchant
  end
```

#### 3. Deterministic Adjudication Verdicts
* **Dispute Sustained (Consumer Protected):** If `Record-Fulfillment` is missing, unverified, or timed out, the capture is ruled unauthorized, and the Adjudicator authorizes immediate rail chargeback or pre-auth cancellation.
* **Dispute Overruled (Merchant Protected):** If the merchant proves legitimate fulfillment via a verified carrier `Record-Fulfillment`, the chargeback is denied, protecting the merchant from friendly fraud.
* **Authority Breach:** If `Record-Payment` reflects a substituted payee or amount exceeding the authorized tolerance rules, the merchant or rogue agent is held liable.

---

## 10. Acceptance cases

### 10.1 Retained from Revision 3 (verbatim)

The following acceptance cases are retained in their **exact, agreed wording** from Revision 3 (`agentic-commerce.md`). They are stated in checkout terms and do not depend on any one implementation:

1. The original £120 mandate does not authorize £126.
2. A valid new approval permits the payment when the actual purchase remains within its scope and the required parties permit it.
3. A delayed approval does not cover changed terms outside its scope. Revocation before dispatch means the payment is not initiated, even before the approval's stated expiry.
4. If an earlier attempt was dispatched but its outcome is unknown, a new approval does not settle that outcome or erase the attempt's relationship to the purchase.
5. A separate, independently authorized purchase can still complete while the first outcome remains unknown (positive control).
6. Negative control for case 4. Attempt A for purchase P is dispatched, but its response is lost and its outcome remains unknown. A recovery path presents attempt B for the same intended payment under fresh approval; B receives a verified refusal before payment dispatch. The record must retain A as unknown and B as refused. B's refusal must not turn the purchase into "nothing was paid" or clear A's unresolved outcome. Mandate sequencing and receipt binding, as in AP2, support this case but do not satisfy it on their own: an Error receipt for B is not yet a verified refusal before dispatch, and it says nothing about A.
7. Where only the merchant's figure for the charge exists, the result afterwards is "not established".

### 10.2 Analysis of gaps in Cases 1 to 7 and suggested enhancements

While Cases 1 to 7 establish core authority and recovery invariants, review has identified five significant gaps:

* **Gap A (Consumer Agent Authentication):** Cases 1–7 do not verify whether the client presenting the mandate is an authorized agent of the consumer or specify transport authentication rules. They leave open whether authentication must be Web Bot Auth or whether AAuth and Verifiable Credentials (via OpenID4VP) can satisfy client authentication.
  * *Enhancement:* Add explicit acceptance checks for credential-based client authentication and request binding (Cases 19 and 20).
* **Gap B (Merchant Seller Trustworthiness):** Cases 1–7 test mandate limits against checkout revisions, but assume that any merchant with a valid domain is trustworthy. They do not test whether the merchant is an accredited legal business or an untrusted entity with a valid domain.
  * *Enhancement:* Add acceptance checks requiring merchant legal identity and accreditation appraisal prior to admission (Cases 8 and 25).
* **Gap C (Paying and Not Receiving Goods / Fulfillment Risk):** Cases 1–7 terminate at financial dispatch/charge and dispute record. They do not test the condition where payment is initiated or settled but the merchant fails to ship the goods.
  * *Enhancement:* Decouple authorization from capture, requiring fulfillment attestations or carrier pickup evidence before financial settlement, and ensuring dispute evidence covers non-delivery (Cases 23 and 26).
* **Gap D (Runtime and Context Provenance):** Cases 1–7 assume the agent's internal prompt context or tool call parameters were not maliciously altered between user approval and checkout dispatch.
  * *Enhancement:* Add context provenance records to verify runtime context integrity (Case 18).
* **Gap E (Persistent Checks vs. "Step-Up Hell"):** Cases 1–7 model all variances as requiring manual human step-up or leading to immediate failure, without distinguishing routine execution within pre-authorized tolerance rules (which should run silently via persistent background checks) from out-of-bounds breaches (which require out-of-band step-up).
  * *Enhancement:* Add acceptance checks for autonomous rule-bounded execution with persistent background checks, and out-of-band enforcement when tolerance rules are breached (Cases 27, 28, and 29).

### 10.3 Proposed additions for Revision 4

| ID | Acceptance Condition | Candidate Architectural Integration |
|---|---|---|
| 8 | Missing required merchant/checkout identity evidence prevents admission under the test policy. | Resource discovery + Admission appraisal (e.g. ARD) |
| 9 | Valid identity cannot compensate for a failed required capability integrity check. | Publisher manifest + Capability attestation |
| 10 | Revoked trust anchor triggers scoped reevaluation of dependent admissions. | Signal distribution + Authorization PDP (e.g. SSF + AuthZEN) |
| 11 | Substituted endpoint, payee or material terms outside approval are blocked before dispatch. | Mandate binding + Enforcement PEP (e.g. AP2) |
| 12 | Independent effect contradicting a verified denial is detected. | Action records + Continuity evaluation |
| 13 | Merchant self-report alone does not establish independently required financial facts. | Evidence repository + Provider observations |
| 14 | Verified continuity finding triggers scoped policy reevaluation, without blanket revocation. | Continuity evaluation + Signal distribution + Authorization PDP |
| 15 | Historical evidence remains verifiable across key rotation, subject to retained validation material. | Action records + Evidence repository + Transparency ledger (e.g. SCITT) |
| 16 | Independent implementations evaluate identical evidence under identical pinned rules consistently. | Continuity evaluation test suite |
| 17 | Replayed or superseded event does not improperly reopen a resolved attempt. | Signal distribution + Durable attempt store (e.g. SSF) |
| 18 | Sufficient verified context provenance records permit detection of an unauthorized effect associated with altered context. | Context provenance records + Action records + Continuity evaluation (see Annex A) |
| 19 | Previously unrelated consumer and merchant complete a permitted purchase using accepted credential or AAuth/OAuth proofs without bilateral workload federation. | Credential presentation + Agent authentication + Mandate binding (e.g. OpenID4VC + AAuth/OAuth + AP2) |
| 20 | A valid credential presented by an unauthorized request signer, or a credential from an untrusted issuer, does not satisfy admission. | Credential verification + Request binding |
| 21 | Credential status change triggers scoped reevaluation, without treating credential validity as mandate validity. | Credential status + Signal distribution + Authorization PDP |
| 22 | The merchant, not the shopping agent, initiates the financial request through its approved processor; a denied merchant dispatch produces no processor submission. | Merchant dispatch PEP + Processor adapter |
| 23 | An approved financial authorization is not treated as capture or settlement; independent processor/rail evidence resolves each applicable stage. | Processor adapter + Action records + Continuity evaluation |
| 24 | A lost processor response retains the attempt as unknown; reconciliation uses native payment references and prevents duplicate financial effects. | Durable attempt store + Processor reconciliation + Signal distribution |
| 25 | A merchant presenting valid domain and LEI credentials that fails independent trust policy appraisal (e.g. unaccredited or flagged on an active risk registry) is refused admission prior to checkout. | Trust appraisal + Resource discovery + Authorization PDP |
| 26 | Financial capture or settlement is held until verified carrier dispatch or order fulfillment evidence is recorded; if fulfillment is unverified or fails, the pre-authorization expires or is reversed without fund transfer. | Processor adapter + Carrier attestation + Action records + Dispute evidence |
| 27 | When an agent action remains strictly within established mandate rules and pre-authorized tolerance bounds (e.g., minor shipping adjustment within allowed range), persistent background checks succeed, and execution proceeds autonomously without human step-up prompts. | Rule-bounded mandate + Persistent PEP checks + PDP |
| 28 | When an attempt breaches mandate rules (e.g., price exceeding tolerance, changed payee, or revoked trust anchor), out-of-band enforcement halts dispatch and triggers step-up re-authorization over a decoupled channel. | Out-of-band PEP + AuthZEN PDP + Decoupled authentication (e.g. CIBA) |
| 29 | An independent evaluator verifies that an executed purchase is backed by a complete, non-repudiable action record binding prompt context provenance, authority mandate, PDP decision, and processor settlement evidence. | Provable Action Records + Transparency ledger + Continuity evaluation (see Annex A) |
| 30 | In a non-delivery or overcharge dispute, an Adjudicator validates the chained, witnessed action records; in the absence of a verified carrier fulfillment record, the Adjudicator sustains the dispute and authorizes rail chargeback, whereas the presence of a valid carrier delivery record overrules the dispute to protect the merchant. | Adjudicator + Provable Action Records + Continuity evaluation + Payment Rail Dispute Adapter |

---

## 11. Standards gaps (Revision 3 taxonomy retained)

| Category | Proposed Additions | Acceptance Cases |
|---|---|---|
| Identity | Credential-based principal/operator/mandate binding; legal entity/domain/checkout/payee linkage; merchant accreditation appraisal | 8, 9, 11, 19, 20, 25 |
| Delegated Authority and Authorization | Scope/revision binding; current approval; operation/attempt correlation; continuity evaluation; two-phase authorization vs capture; rule-bounded tolerance bands | 1–6, 11, 12, 23, 27 |
| Cross-Domain Federation & Data Sharing | Issuer trust discovery without bilateral workload federation; authenticated evidence exchange; independent provider and carrier observations; signal distribution; decoupled step-up channels | 7, 10, 13–15, 19, 21, 26, 28 |
| Ecosystem Interoperability | Resource discovery admission references; native evidence adapters; context provenance records; shared refusal and outcome semantics; provable action envelopes | 8, 9, 16, 18, 29 |
| Life Cycle Management & Dispute Adjudication | Revocation, recovery, durable unresolved state, fulfillment verification, carrier attestations, historical verification, event supersession, persistent background checks, Adjudicator evaluation of witnessed action records | 3–6, 10, 14, 15, 17, 24, 26, 27, 28, 30 |

---

## 12. Proposed work items and roadmap

The working group work items are structured to decouple core use case specifications from implementation profiles:

| Work Item | Priority | Generalized Deliverable Scope |
|---|---|---|
| P1 Resource evidence and admission appraisal | First | Admission pack semantics, trust anchor references, hook contract (H0–H6) and refusal vocabulary (see Annex B.1) |
| P2 Commerce mandate and verifiable evidence | First | Native artifact bindings, operation/attempt correlation, independent financial and fulfillment evidence |
| P3 Context provenance and runtime binding | Next | Context provenance and runtime trust record references, disclosure rules, unified action capsule runtime profiles (see Annex A.5) |
| P4 Continuous authorization and cross-domain event sharing | Next | Event schema, scoped policy inputs, ordering, supersession, and continuous evaluation (see Annex B.2) |
| P5 Interoperability test suite | Throughout | Positive/negative test vectors for acceptance cases 1–30 across independent implementations |

---

## Annex A: Example implementations and runtime profiles

*(Informative annex: catalogs concrete runtime systems, commercial frameworks, and unified profiles without making the core use case dependent on a single stack.)*

### A.1 Cross-cutting alignment matrix

To ensure implementation neutrality and provide a transparent mapping between requirements and technical solutions (addressing feedback from Francesco Marinoni Moretto and Tejaswi Suresh), the table below maps each operational step of the agentic commerce life cycle to open specifications, named implementations or reference code, maturity status (`specified`, `implemented`, `proposed`), and Community Group work item relevance.

| Step / Life cycle concern | Revision 3 heading & standards gap | Open specifications (IETF / OpenID / W3C / ISO) | Named implementations & reference profiles | Status | CG work item |
|---|---|---|---|---|---|
| **1. Discovery and capability negotiation** | Observations (agent & merchant), Ecosystem Interoperability | ARD Discovery (`draft-bu-dawn-ard-discovery-00`) [ARD-D], UCP business profile (`/.well-known/ucp`) [UCP], ARD Architecture (`draft-bu-dawn-ard-architecture-00`) [ARD-A] | ARD lookup client, UCP manifest validators | `specified` (ARD, UCP) | P1 (Hook H0) |
| **2. Identity verification and accreditation** | Identity, Observations (operator vs principal, domain control vs legal identity) | Web Bot Auth (`draft-ietf-webbotauth-httpsig-protocol`) [WBA], AAuth (`draft-hardt-oauth-aauth-protocol-11`) [AAUTH], W3C VC 2.0 [VC], OpenID4VP [VP], OpenID Federation 1.0 [FED], Merchant Identity Assertions (`draft-anders-merchant-identity-assertions`) [MIA], DNSID (`draft-ihsanullah-dnsid`) [DNSID] | GLEIF vLEI trust anchor verifiers, Web Bot Auth key directories, OpenID4VP wallet agents | `specified` (Web Bot Auth, AAuth, W3C VC, OpenID4VP, OpenID Fed), `proposed` (MIA, DNSID) | P1 (Hook H1) |
| **3. Delegated authority and mandate presentation** | Delegated Authority and Authorization, AP2 references | W3C VC 2.0 [VC], OpenID4VP [VP], OAuth 2.0 RAR (RFC 9396) [RAR], Verifiable Intent [VI], AP2 Payment Mandate schema [AP2-4] | AP2 client reference SDK, AAuth resource token issuers | `specified` (VC, RAR, AP2), `proposed` (Verifiable Intent) | P1 (Hook H3), P2 (Dynamic Mandates) |
| **4. Terms negotiation and basket approval** | Delegated Authority and Authorization, Observations (an approval covers terms, not a checkout) | AuthZEN Access Request Approval Profile 1.0 [APPROVAL], RFC 9457 Problem Details [REFUSAL], AP2 Checkout Mandate [AP2-3] | AuthZEN Policy Decision Point (PDP) engines, AP2 checkout verifiers | `specified` (AuthZEN, AP2, RFC 9457) | P2 (Mandate Binding) |
| **5. Payment dispatch and execution gating** | Delegated Authority and Authorization, Payment dispatch | OAuth 2.0 DPoP (RFC 9449) [DPOP], OpenID CIBA [CIBA], RFC 9421 HTTP Message Signatures [HTTP], AP2 Payment Receipt [AP2-5], Two-Party Settlement Records (`draft-mih-agent-settlement-records-01`) [SETTLEMENT] | Mastercard Agent Pay [MC] & Agent Pay for Machines [MC-MACHINES], Stripe / Adyen agentic checkout connectors | `specified` (DPoP, CIBA, HTTP Sig, Settlement draft), `implemented` (Mastercard Agent Pay) | P1 (Hook H4) |
| **6. Continuous authority evaluation** | Delegated Authority and Authorization, Observations (from afterwards: the person, or their bank) | IETF AMEP (`draft-stafordtituss-agentic-mandate-evidence-02`) [AMEP], in-toto Attestation Framework, SCITT (RFC 9943) [SCITT], IETF AAC (`draft-mih-scitt-agent-action-capsule-06`) [AAC], Evidence Layer (`draft-mih-agent-evidence-layer-01`) [EL] | AMEP Reference Verifiers & Conformance Suite, ActionState / Evidence Layer Library [EL-LIB], HOL CIGAR [CIGAR], AgentTrust TRACE [TRACE] | `specified` (AMEP draft, AAC draft, SCITT, in-toto), `implemented` (AMEP verifiers & test suite, CIGAR, TRACE, ActionState) | P1 (Hook H6), P3 (Provenance & Action Records) |
| **7. Cross-domain security signal distribution** | Cross-Domain Federation & Data Sharing, Ecosystem Interoperability | OpenID Shared Signals Framework (SSF 1.0) [SSF], CAEP 1.0 [CAEP], RISC 1.0 [RISC], RFC 8417 Security Event Token (SET) [SET] | OpenID SGNL engines, SSF Transmitters / Receivers, Webhook event hubs | `specified` (SSF, CAEP, RISC, SET), `proposed` (Agentic continuous authorization profile) | P4 (Continuous Authorization SSF Profile) |
| **8. Recovery, dispute handling, and post-execution adjudication** | Life Cycle Management, Observations (unknown outcome, independent figure from provider, receipts bound to mandate) | RFC 9457 Problem Details [REFUSAL], SCITT Transparency Ledger (RFC 9943) [SCITT], in-toto statement verification, Two-Party Settlement Records [SETTLEMENT] | Dispute Adjudicator evaluation engines, Banking chargeback portals, Transparency service verifiers | `specified` (SCITT, in-toto, Settlement), `proposed` (Adjudicator profile) | P1 (Hooks H5 & H6), P5 (Interoperability Test Suite) |

### A.2 HOL CIGAR (Context Intelligence Graph Agentic Runtime)
HOL CIGAR supplies governed context selection, source provenance, and bounded handoffs. It generates cryptographic context references and integrity commitments that serve as evidence of the exact context under which an agent took an action, supporting the evaluation of Case 18 [CIGAR].

### A.3 AgentTrust (TRACE)
AgentTrust TRACE provides signed runtime trust records verifying agent execution environments, policy enforcement points, and witness statements [TRACE].

### A.4 ActionState and Mesh-LLM
Mesh-LLM capsule experiments and the Evidence Layer Library (ActionState) illustrate distributed action records for cross-node evidence and micropayment experiments, demonstrating how AACs can be exchanged across federated nodes [EL-LIB] [AAC-SITE].

### A.5 Commercial network and payment frameworks
Commercial payment networks offer proprietary agentic acceptance integrations and tokenized machine payment services (e.g., Mastercard Agent Pay [MC] and Agent Pay for Machines [MC-MACHINES]). In this architecture, such frameworks operate behind the merchant payment adapter boundary as optional rail-specific integrations rather than mandatory open standards.

### A.6 Unified runtime evidence profiles for AAC
Rather than treating context provenance (CIGAR), runtime trust (TRACE), observability (OpenTelemetry), and action records (AAC) as disjoint stacks, implementations can simplify this plane as a **unified evidence layer with extended runtime profiles for AAC**:
1. **Base Action Capsule (AAC):** Provides the core digest-bound action envelope signed by the producing agent or PEP [AAC].
2. **Context Provenance Profile:** Embeds or references context graphs and prompt digests within the AAC payload extensions (implementing CIGAR concepts).
3. **Runtime Attestation Profile:** Embeds or links signed enclave attestations, execution integrity proofs, and witness statements (implementing TRACE concepts).
4. **Telemetry & Observability Profile:** Integrates standard OpenTelemetry trace and span contexts (`draft-palanisamy-scitt-aac-otel`) to correlate distributed multi-agent operations across domains [AAC-OTEL].

```mermaid
flowchart TD
  subgraph UNIFIED[Unified AAC Runtime Profile]
    AAC[Agent Action Capsule Core]
    CTX[Context Provenance Profile]
    ATT[Runtime Attestation Profile]
    OTEL[Telemetry & OTel Profile]
    AAC --- CTX
    AAC --- ATT
    AAC --- OTEL
  end
  UNIFIED --> EL[Evidence Layer Storage / Evidence Book]
  EL --> AMEP[AMEP Continuity Evaluation]
```

---

## Annex B: Community Group work items and interoperability specifications

*(Informative working group annex: contains detailed profiles for proposed Community Group deliverables P1 and P4.)*

### B.1 Admission hooks specification (Work Item P1)
This work item defines explicit admission appraisal contracts and standardized refusal codes:

| Hook | Responsibility | Primary check | Evidence produced |
|---|---|---|---|
| H0 Discovery appraisal | Resource & endpoint verification | Publisher manifest, descriptor, and origin binding | Manifest appraisal |
| H1 Peer admission | Identity & accreditation appraisal | Legal entity credentials, accreditation standing, trust anchors | Scoped admission decision |
| H2 Capability invocation | Capability integrity | Skill digest, tool attestation, allowed resource scope | Capability appraisal |
| H3 Mandate presentation | Authority evaluation | Mandate issuer, principal, constraints, revision, payee role | Authorization decision |
| H4 Payment dispatch | Irreversible boundary gating | Current authority, exact terms, replay, revocation fencing | Dispatch decision and call record |
| H5 Recovery | Idempotent re-execution | Unresolved attempts, idempotency, current approval | Recovery decision |
| H6 Post-execution evaluation | Effect & fulfillment evaluation | Observed financial effects, carrier delivery attestations, continuity | Reconciliation and AMEP verdict |

### B.2 Evidence-informed continuous authorization (Work Item P4)
This work item defines an SSF/CAEP profile for exchanging verified evidence evaluation findings across trust domains:

#### Event Payload Schema
In addition to standard SSF / CAEP subject identifiers, continuous authorization event payloads carry explicit cryptographic evidence bindings:
- `purchase_id`: Stable cross-attempt purchase identifier.
- `attempt_id`: Specific execution attempt identifier.
- `verdict_digest`: Cryptographic digest (`alg:hash`) of the evaluator's signed in-toto verdict statement, enabling the subscriber to fetch the record from the evidence repository and verify the evaluator's signature offline before taking action.
- `gaps`: Required for `.../authority-continuity-unresolved`. An array of strings enumerating the specific missing evidence types (e.g., `["payment-receipt"]` or `["carrier-pickup-attestation"]`). This allows the receiving PDP/PEP to differentiate between waiting for a delayed downstream event or issuing a targeted evidence request, rather than triggering an indiscriminate re-evaluation or blanket refusal.

| Illustrative event URI | Authorized source | Semantics & Payload Highlights | Local PEP/PDP response |
|---|---|---|---|
| `.../mandate-revoked` | Mandate issuer | Principal revoked purchase mandate | Deny affected authority |
| `.../authority-continuity-violated` | AMEP evaluator | Verification revealed authority breach; carries `verdict_digest` | Suspend affected operation; verify verdict signature offline |
| `.../authority-continuity-unresolved` | AMEP evaluator | Critical evidence missing or delayed; carries `verdict_digest` and `gaps` | Hold dependent action or request specific missing evidence named in `gaps` |
| `.../authority-continuity-preserved` | AMEP evaluator | Verified evidence confirms authority maintained; carries `verdict_digest` | Reevaluate restriction; not automatic permit |
| `.../admission-invalidated` | Admission service | Trust anchor or accreditation revoked | Reappraise resource |
| `.../capability-integrity-changed` | Attestation service | Skill digest or enclave attestation invalid | Require readmission |
| `.../payment-outcome-unknown` | Payment observer | Attempt response lost; charge unconfirmed | Hold duplicate-risk retry |
| `.../payment-outcome-resolved` | Payment processor | Processor confirms charge succeeded or failed | Reevaluate recovery hold |
| `.../fulfillment-unverified` | Carrier / logistics | Expected shipment failed or timed out | Hold payment capture or initiate void |
| `.../fulfillment-confirmed` | Carrier / logistics | Signed carrier pickup or delivery recorded | Authorize financial capture |

---

## Annex C: Decision records in agentic commerce: ecosystem rationale and opinionated perspective

*(Informative annex: provides an opinionated perspective and architectural rationale on why immutable Decision Records—not ephemeral network authorization checks—are essential for agentic commerce across all ecosystem stakeholders.)*

### C.1 The Ephemeral Authorization Trap in Agentic Systems

In traditional human-driven web architectures, authorization is treated as a transient, ephemeral network event. A user authenticates, an identity provider issues an access token or session cookie, and a resource server admits or rejects incoming requests at the transport boundary. Once an API call completes, the ephemeral authorization context evaporates: application databases persist only the business record (such as an order line or balance change), while the underlying policy evaluation that permitted that specific transition vanishes.

In **agentic commerce**, this ephemeral authorization model creates severe systemic risk:
1. **Asynchronous Execution Without Continuous Human Supervision:** Autonomous shopping agents reason, plan, decompose tasks, and invoke remote capabilities over minutes, hours, or days without a human actively monitoring each tool invocation.
2. **Non-Deterministic Reasoning and Prompt Drift:** Large Language Models (LLMs) and autonomous planners can hallucinate parameters, drift from initial instructions, or fall prey to indirect prompt injection from malicious merchant listings. A transport token or API key proves only that *an agent held a credential*, but proves nothing about *why* the agent decided to execute a transaction, *which prompt context* triggered it, or *which policy rules* permitted the financial commitment.
3. **The Multi-Party Post-Hoc Blame Dilemma:** When an erroneous, malicious, or disputed transaction occurs (such as an overcharge, an unauthorized item substitution, or a failure to deliver), ephemeral checks leave behind only a disputed charge and a generic access log. The merchant blames the buyer's "rogue bot"; the consumer claims their agent was hacked or misunderstood instructions; the payment rail faces conflicting claims; and the issuing bank has zero cryptographic proof to adjudicate liability objectively.

> [!IMPORTANT]
> **The Opinionated Stance:**
> In agentic systems, authorization MUST NOT be treated as a transient transport gate. Every policy evaluation that crosses an administrative, financial, or data boundary MUST produce a cryptographically signed, immutable **Decision Record**. An agentic transaction is not valid because an API endpoint accepted a token; it is valid because an unbroken, verifiable chain of decision records and transparency receipts proves it adhered to authorized policy from inception to settlement.

---

### C.2 Anatomy of a Cryptographically Bound Decision Record

Aligning with the **AuthZEN Access Request Approval Profile** and **NIST SP 800-207 Policy Decision Points**, a cryptographically bound Decision Record binds four decoupled dimensions into a single tamper-evident statement:

```mermaid
flowchart TD
  subgraph DR["Cryptographically Bound Decision Record"]
    direction TB
    ID["Metadata: decision_id, timestamp, subject_id"]
    CTX["Context Binding: Hash of governed context provenance (prompt, tools)"]
    MAN["Mandate Binding: Hash of active purchase mandate & allowed bounds"]
    POL["Policy Binding: Hash & version of evaluated machine policy rules"]
    RES["Verdict & Trace: PERMIT / DENY / STEP-UP with standardized reason codes"]
    SIG["Cryptographic Signature: Signed by Authorization PDP"]
    ID --- CTX
    CTX --- MAN
    MAN --- POL
    POL --- RES
    RES --- SIG
  end
  DR -->|Register| SCITT["SCITT Transparency Service"]
  SCITT -->|Append-Only Ledger| RECEIPT["SCITT Inclusion Receipt"]
  RECEIPT -->|Immutable Proof| ADJ["Ecosystem Adjudicator / Arbiter"]
```

1. **Deterministic Identity & Subject:** Explicitly identifies the executing agent instance, the authorizing human principal, and the target merchant or service.
2. **Context Provenance Binding:** Embeds the cryptographic hash (`sha-256`) of the governed context provenance graph, tool descriptors, and runtime trust state under which the request was generated. This guarantees that post-hoc audits can verify that the agent acted on authentic user instructions rather than an injected prompt.
3. **Mandate & Budget Commitment:** References the exact cryptographic hash of the active purchase mandate, including authorized spending limits, category constraints, and authorized tolerance rules.
4. **Policy Versioning:** Records the precise version, rule identifiers, and engine metadata of the access control policy evaluated by the Policy Decision Point (PDP).
5. **Verdict & Evaluation Trace:** Specifies the explicit outcome (`PERMIT`, `DENY`, `STEP_UP_REQUIRED`, or `SCOPED_HOLD`) paired with standardized RFC 9457 machine-readable refusal or approval codes (e.g., `mandate_tolerance_exceeded`, `merchant_unaccredited`, `step_up_timeout`), replacing blind HTTP 401/403 errors.
6. **Immutable SCITT Receipt:** The Decision Record is notarized via an independent SCITT transparency service (RFC 9943), embedding a Merkle inclusion proof that establishes chronological non-repudiation across trust domains.

---

### C.3 Ecosystem Rationale Across Stakeholders

Emitting and anchoring Decision Records across the commerce pipeline provides distinct, high-value guarantees to each stakeholder in the ecosystem:

```mermaid
mindmap
  root((Ecosystem Rationale))
    Consumer / Buyer
      Protection from bot hallucination
      Freedom from 'Step-Up Hell'
      Cryptographic dispute proof
    Merchant / Seller
      Unforgeable chargeback shield
      Clear liability boundary
      Decoupled agent compliance
    Payment Rails / Banks
      Deterministic dispute adjudication
      Automated reconciliation
      Elimination of manual arbitration
    Regulators / Auditors
      Explainable AI accountability
      Zero-knowledge privacy preservation
      NIST SP 800-207 / EU AI Act compliance
```

#### 1. The Consumer and Authorized Principal
* **Protection Against Bot Hallucinations and Prompt Drift:** The consumer's financial exposure is strictly fenced by the mandate hash embedded in the Decision Record. Even if an agent hallucinates a premium tier or additional accessories, the PDP issues a `DENY` or `STEP_UP_REQUIRED` decision record before any dispatch request reaches the payment gateway.
* **Freedom from "Step-Up Hell":** By encoding tolerance rules into machine-evaluable policies, the consumer enjoys seamless autonomous shopping. Background checks execute persistently and silently against the mandate, generating silent `PERMIT` decision records. The consumer is only prompted when an actual policy breach occurs, eliminating user fatigue.
* **Cryptographic Non-Repudiation in Disputes:** If a merchant charges an incorrect amount or misrepresents an item, the consumer can present the signed Decision Record proving exactly what was authorized, shifting liability away from the consumer.

#### 2. The Merchant and Checkout Seller Agent
* **Unforgeable Shield Against Friendly Fraud:** Merchants face mounting risks of "friendly fraud" where consumers claim an autonomous purchase was accidental or unauthorized by their bot. A signed Decision Record registered on SCITT proves that an authorized PDP verified the consumer's mandate and context before the checkout request was processed.
* **Liability Isolation Before Order Fulfillment:** Before releasing physical goods or non-reversible digital assets, the merchant's PEP inspects the signed Decision Record and SCITT receipt. If the record is valid and counter-signed, the merchant has guaranteed legal proof of authorization, isolating the merchant from internal client-side agent failures.
* **Zero Burden of Customer Agent Governance:** Merchants do not need to understand or inspect the internal neural network weights, prompt templates, or orchestration logic of thousands of third-party consumer bots. They only verify standardized, signed Decision Records against trusted policy profiles.

#### 3. Payment Rails, Card Networks, and Acquirers/Issuers
* **Deterministic, Automated Dispute Adjudication:** Today, card chargebacks and disputes cost the global financial industry billions annually in manual investigation and arbitration. In this architecture, an automated **Adjudicator** takes three cryptographically bound inputs:
  1. The **Decision Record** (proving authorization and allowed payee/role);
  2. The **Payment Pre-Authorization Record** (proving financial initiation);
  3. The **Fulfillment Attestation** (proving carrier delivery or capture).
  Disputes are resolved in milliseconds: if the charge matches the Decision Record and carrier delivery is attested, the merchant wins; if the charge deviates from the mandate or delivery attestation is missing, the consumer is refunded automatically.
* **Audit-Proof Reconciliation:** Acquirers and issuers eliminate multi-attempt reconciliation uncertainty (Case 4 and Case 6). Every attempt has a distinct attempt ID tied to the parent purchase ID and its corresponding Decision Record.

#### 4. Regulators, Compliance Officers, and Adjudicators
* **Explainability and AI Governance Compliance:** Emerging regulatory frameworks (including the **EU AI Act** Article 12 on record-keeping for high-risk AI, and **NIST SP 800-218** on software and action integrity) require organizations to demonstrate accountability for automated decisions. Decision Records provide verifiable proof of every autonomous action.
* **Privacy-Preserving Audits via Zero-Knowledge Digests:** Full conversational prompts and private consumer instructions are never exposed on public transparency ledgers. The Decision Record carries only cryptographic hashes (`sha-256`) of the context graph and terms. During an audit or legal subpoena, the consumer can selectively disclose the pre-image matching the hash, preserving end-user privacy while maintaining rigorous auditability.

---

### C.4 Decision Record Life Cycle and SCITT Notarization Pipeline

The following sequence illustrates how a Decision Record is generated, notarized, and later verified during dispute adjudication:

```mermaid
sequenceDiagram
  autonumber
  actor C as Consumer
  participant A as Shopping Agent
  participant PDP as Authorization PDP (AuthZEN)
  participant PEP as Out-of-Band PEP
  participant SCITT as SCITT Transparency Service
  participant M as Merchant Checkout
  participant PAY as Payment Processor
  participant ADJ as Dispute Adjudicator

  C->>A: "Buy running shoes up to £120"
  Note over A: Builds prompt context and selects shoes (£115)
  A->>PDP: Access Request (Context Digest, Mandate Digest, Terms)
  PDP->>PDP: Evaluate against active policy rules
  PDP-->>PEP: Signed Decision Record (Verdict: PERMIT, Reason: OK)
  PEP->>SCITT: Submit Decision Record for Registration
  SCITT-->>PEP: Return SCITT Inclusion Receipt
  PEP->>M: Forward Dispatch Call with Decision Record and SCITT Receipt
  M->>M: Verify Decision Record and SCITT Receipt
  M->>PAY: Initiate Pre-Authorization
  PAY-->>M: Payment Pre-Authorized
  M-->>A: Dispatch Confirmed

  Note over A,ADJ: 14 Days Later: Consumer Disputes Non-Delivery
  C->>ADJ: Dispute: "Charged £115 but shoes never arrived"
  ADJ->>SCITT: Fetch Notarized Decision Record and Receipts
  ADJ->>M: Request Carrier Delivery Attestation
  alt Merchant has verified carrier delivery attestation
    M-->>ADJ: Signed Carrier Delivery Attestation
    ADJ-->>C: Dispute Rejected (Delivery Proven)
  else Delivery attestation missing or expired
    M-->>ADJ: No delivery evidence available
    ADJ->>PAY: Issue Automated Void or Refund
    ADJ-->>C: Dispute Upheld (Refund Issued)
  end
```

---

## Annex D: Alignment with WebMCP (W3C Web Machine Learning CG draft)

*(Informative annex: details how the discovery, admission, continuous authorization, and verifiable evidence patterns in this specification govern in-page agent tools within WebMCP browser environments.)*

### D.1 WebMCP Architecture and the Agentic Commerce Gap

The **WebMCP** specification ([W3C Web Machine Learning Community Group draft][WEBMCP] and Chrome AI documentation) defines an in-browser JavaScript API (`document.modelContext` / `navigator.modelContext`) that enables web pages to register client-side tools directly into the browser runtime:
* **Tool Registration:** A web page registers functions via `document.modelContext.registerTool({ name, description, parameters, execute })`.
* **Tool Discovery & Events:** The browser or assistive agent inspects registered tools bound to the page's security `origin`, listening for lifecycle events such as `toolchange` (when tools are dynamically added, modified, or removed by the page), `toolactivated`, and `toolcancel`.
* **Tool Execution:** The browser agent invokes the tool via `executeTool(name, input)`. The tool function executes directly inside the web page's JavaScript execution context, utilizing the user's existing session, cookies, and page state.

The WebMCP explainer notes that while a page "can be thought of as an in-page MCP server," WebMCP is **not** MCP carried over network transports (JSON-RPC, WebSockets, or SSE). Rather, it is a native DOM/browser API designed for user-agent and assistive interactions inside a web page. Fully autonomous headless agents with no browser UI are an explicit non-goal.

While WebMCP provides an elegant, ergonomic model for web pages to expose transactional tools (such as `add_to_cart` or `checkout`), conducting financial transactions via in-page scripts reveals critical security and governance gaps:
1. **Origin Verification is Not Legal Accreditation (Hook H0 / H1):** WebMCP tools are scoped to the page's security `origin` (e.g., `https://shop.example`). However, HTTPS origin control proves only that the script came from that domain; it does not prove that the shop is an accredited, registered legal business rather than a look-alike storefront.
2. **Dynamic Tool Mutation & Indirect Injection (Hook H2):** Because pages can register or mutate tools at runtime (`toolchange`), a compromised third-party script or ad tag could alter tool descriptions, inject adversarial prompt instructions, or manipulate input parameters.
3. **Unchecked Client-Side Authority (Hook H3 / H4):** When an agent invokes `executeTool("checkout", input)`, the browser executes the tool with whatever arguments the model generated. If the agent hallucinated or was influenced by adversarial on-page text, the script could trigger an unauthorized order.
4. **Execution in Untrusted Client Space:** The web page runs in the user's browser, but the code was delivered by the merchant. The client-side script itself cannot be the sole verification or enforcement authority for financial commitments. Verification must occur at two boundaries:
   - In the **browser / agent host** (via an Out-of-Band PEP before `executeTool()` is called);
   - In the **merchant's backend API** (before funds are pre-authorized or orders fulfilled).
5. **Absence of Immutable Audit Evidence (Hook H6):** Standard WebMCP executions leave no cryptographic trail connecting the user's mandate to the merchant's backend order. In a dispute, neither party has tamper-evident proof of what was authorized versus what was executed.

---

### D.2 Layering Trust Seams onto WebMCP Primitives

The admission, authorization, and evidence hooks defined in this specification map cleanly onto WebMCP's browser lifecycle:

| WebMCP DOM Primitive | Trust Seam / Proposal Extension | Operational Mechanism & Invariant |
|---|---|---|
| **Page Origin & Navigation** | **Discovery & Accreditation Appraisal (Hooks H0 & H1)** | When navigating to a shop origin, the browser agent host verifies the merchant's ARD manifest (`/.well-known/ard`) and legal entity credentials (vLEI / GLEIF) before exposing registered tools to the user. |
| **`registerTool()` & `toolchange` Event** | **Capability Integrity & Schema Attestation (Hook H2)** | When `registerTool()` is called or a `toolchange` event fires, the agent host computes a cryptographic digest of the tool's schema and description, validating it against the merchant's declared capability profile. |
| **Agent Decision Boundary** | **Out-of-Band PEP & AuthZEN Evaluation (Hooks H3 & H4)** | Before invoking `executeTool()`, the browser agent host's internal PEP intercepts the call out-of-band. It queries an AuthZEN PDP with the context provenance digest, active purchase mandate, and tool arguments (`amount`, `items`). |
| **`executeTool(name, input)` Arguments** | **Decision Record & SCITT Receipt Propagation** | The PEP passes the signed **Decision Record** and **SCITT inclusion receipt** as explicit tool input parameters (`decisionRecord`, `scittReceipt`). The page's JavaScript forwards these to the merchant's backend order API. |
| **Merchant Backend Fulfillment** | **Backend Authorization Verification** | The merchant's backend checkout service verifies the Decision Record and SCITT receipt against trusted anchors before pre-authorizing payment, ensuring client-side page tampering cannot bypass policy. |
| **`executeTool()` Return Value** | **Verifiable Action Records & Delivery Binding (Hook H6)** | The order reference and payment pre-auth ID returned by `executeTool()` are encapsulated into a signed Verifiable Action Record, binding payment capture to carrier delivery attestations. |
| **`toolcancel` & Page Lifecycle** | **Continuous Control via SSF Signals** | If an OpenID Shared Signals (SSF/CAEP) event revokes the mandate or flags merchant risk, the agent host cancels active tool execution via `toolcancel` and suppresses further invocations. |

---

### D.3 WebMCP Browser Host Architecture & Out-of-Band PEP

In this model, the **Out-of-Band PEP** resides within the browser or agent host runtime (e.g., browser AI subsystem or trusted extension), positioned between the agent's reasoning engine and the WebMCP DOM API:

```mermaid
flowchart TD
  subgraph BROWSER_TAB["Browser Tab (Page Execution Context: shop.example)"]
    direction TB
    PAGE_JS["Merchant Web Page Script"]
    WMCP_REG["document.modelContext.registerTool()"]
    PAGE_JS -->|Registers checkout tool| WMCP_REG
  end

  subgraph AGENT_HOST["Browser Agent Host / Assistive AI Runtime"]
    direction TB
    AGENT["Assistive Shopping Agent / LLM"]
    PEP["Out-of-Band PEP (Host Interceptor)"]
    CTX_ENG["Context Provenance Tracker"]
    AGENT -->|Requests executeTool| PEP
    CTX_ENG -.->|Context Digest| PEP
  end

  subgraph CONTROL_PLANE["Decoupled Control Plane"]
    PDP["AuthZEN Policy Decision Point (PDP)"]
    SCITT["SCITT Transparency Service"]
    POLICY["Machine Policy Rules & Mandate"]
    PDP --- POLICY
  end

  subgraph MERCHANT_BACKEND["Merchant Backend Infrastructure"]
    API["Merchant Order & Checkout API"]
    PSP["Payment Processor (Pre-Auth / Capture)"]
    API --> PSP
  end

  WMCP_REG -.->|toolchange event: expose tool| PEP
  PEP -->|1. Evaluate Access Request| PDP
  PDP -->>|2. Signed Decision Record| PEP
  PEP -->|3. Notarize Decision| SCITT
  SCITT -->>|4. SCITT Inclusion Receipt| PEP
  PEP -->|5. executeTool with Decision Record & Receipt| WMCP_REG
  WMCP_REG -->|6. POST /api/checkout with Evidence| API
  API -->>|7. Order ID & Pre-Auth Token| WMCP_REG
  WMCP_REG -->>|8. executeTool resolves| PEP
  PEP -->>|9. Encapsulated Action Record| AGENT
```

---

### D.4 WebMCP In-Page Checkout Sequence Flow

The following sequence illustrates the interaction between the in-page WebMCP registration, the browser agent host PEP, and the merchant's backend API:

```mermaid
sequenceDiagram
  autonumber
  actor User as Consumer
  participant Page as Merchant Page (shop.example)
  participant Host as Browser Agent Host (with PEP)
  participant PDP as AuthZEN PDP
  participant SCITT as SCITT Transparency Service
  participant Back as Merchant Backend API
  participant PSP as Payment Processor

  Page->>Page: Page loads in user tab
  Page->>Host: registerTool({ name: "checkout", parameters: {...}, execute: fn })
  Host->>Host: Hook H0/H1: Verify shop.example accreditation via ARD & GLEIF
  Host->>Host: Hook H2: Hash tool schema on toolchange event

  User->>Host: "Buy these shoes if under £120"
  Note over Host: Agent selects size & prepares checkout input (£115)
  Host->>Host: Intercept before executeTool() (irreversible boundary)

  Host->>PDP: Evaluate (Context Digest, Mandate Digest, Amount=£115)
  PDP->>PDP: Verify terms within mandate & tolerance rules
  alt Mandate Breached
    PDP-->>Host: Decision: DENY (Reason: mandate_limit_exceeded)
    Host-->>User: Notification: "Purchase rejected: exceeds £120 mandate"
  else Mandate Permitted
    PDP-->>Host: Decision: PERMIT (Signed Decision Record)
    Host->>SCITT: Register Decision Record
    SCITT-->>Host: Return SCITT Inclusion Receipt
    Host->>Page: executeTool("checkout", { items, amount: 115, decisionRecord, scittReceipt })
    Page->>Back: fetch("/api/checkout", { items, amount, decisionRecord, scittReceipt })
    Back->>Back: Verify Decision Record signature & SCITT receipt
    Back->>PSP: Pre-Authorize Payment (£115)
    PSP-->>Back: Pre-Auth ID: tx_44920
    Back-->>Page: 200 OK { orderId: "ord_991", preAuthId: "tx_44920" }
    Page-->>Host: Tool execution resolves successfully
    Host->>Host: Hook H6: Encapsulate Verifiable Action Record
    Host-->>User: "Shoes purchased for £115 (Order #ord_991). Delivery pending."
  end
```

---

## 13. References

Pinned draft links are used where independently checked; other pointers are live references or inherited from Revision 3. Internet-Drafts and draft profiles are work in progress. Access date: 28 November 2026.

### 13.1 Normative and Informative Standards

| Key | Specification / Document | Organization | Status / Purpose |
|---|---|---|---|
| **MAP** | [Agentic Standards Map][MAP] | Community | Research map & taxonomy reference |
| **ARD-A** | [ARD Architecture -00][ARD-A] | IETF | Autonomous Resource Discovery Architecture |
| **ARD-D** | [ARD Manifest and Lookup -00][ARD-D] | IETF | Autonomous Resource Discovery Protocol |
| **AAC** | [Agent Action Capsule -06][AAC] | IETF | Action encapsulation & verifiable records (Annex A.5) |
| **EL** | [Evidence Layer -01][EL] | IETF | Distributed evidence graph architecture |
| **SETTLEMENT** | [Two-Party Settlement Records -01][SETTLEMENT] | IETF | Settlement & escrow outcome records |
| **AMEP** | [Continuity Evaluation -02][AMEP] | IETF | Continuous authority evaluation protocol (Annex A.1 & B) |
| **CIGAR** | [HOL CIGAR][CIGAR] | Open Source | Context intelligence graph runtime (Annex A.2) |
| **TRACE** | [AgentTrust TRACE][TRACE] | Open Specification | Signed runtime trust records (Annex A.3) |
| **EL-LIB** | [Evidence Layer Library][EL-LIB] | Open Source | ActionState evidence implementation (Annex A.4) |
| **AAC-SITE** | [AAC project][AAC-SITE] | Open Source | Action capsule implementation reference (Annex A.4) |
| **AP2** | [AP2 Protocol][AP2-1] | Open Specification | Mandate verification & receipt binding [AP2-1]–[AP2-5] |
| **MCP** | [Model Context Protocol][MCP] | Open Specification | Tool & resource invocation standard |
| **WEBMCP** | [WebMCP Draft][WEBMCP] | W3C WebML CG | Browser DOM API for in-page model context tools (Annex D) |
| **ARD-A** | [ARD Architecture -00][ARD-A] | IETF | Autonomous Resource Discovery Architecture |
| **ARD-D** | [ARD Manifest and Lookup -00][ARD-D] | IETF | Autonomous Resource Discovery Protocol |
| **AAC** | [Agent Action Capsule -06][AAC] | IETF | Action encapsulation & verifiable records (Annex A.5) |
| **EL** | [Evidence Layer -01][EL] | IETF | Distributed evidence graph architecture |
| **SETTLEMENT** | [Two-Party Settlement Records -01][SETTLEMENT] | IETF | Settlement & escrow outcome records |
| **AMEP** | [Continuity Evaluation -02][AMEP] | IETF | Continuous authority evaluation protocol (Annex A.1 & B) |
| **CIGAR** | [HOL CIGAR][CIGAR] | Open Source | Context intelligence graph runtime (Annex A.2) |
| **TRACE** | [AgentTrust TRACE][TRACE] | Open Specification | Signed runtime trust records (Annex A.3) |
| **EL-LIB** | [Evidence Layer Library][EL-LIB] | Open Source | ActionState evidence implementation (Annex A.4) |
| **AAC-SITE** | [AAC project][AAC-SITE] | Open Source | Action capsule implementation reference (Annex A.4) |
| **AP2** | [AP2 Protocol][AP2-1] | Open Specification | Mandate verification & receipt binding [AP2-1]–[AP2-5] |
| **MCP** | [Model Context Protocol][MCP] | Open Specification | Tool & resource invocation standard (Annex D) |
| **WEBMCP** | [WebMCP Integration][WEBMCP] | Community / Open Source | Browser-native agent tool integration (Annex D) |

### 13.2 NIST Standards and Security Guidelines

| Key | Standard / Publication | Title | Role in Architecture |
|---|---|---|---|
| **[NIST-800-207]** | [NIST SP 800-207][NIST-800-207] | Zero Trust Architecture | Continuous verification; decoupled PDP/PEP control plane; out-of-band enforcement |
| **[NIST-800-207A]** | [NIST SP 800-207A][NIST-800-207A] | A Zero Trust Architecture Model for Access Control in Cloud-Native Applications | Decoupled policy enforcement across distributed microservices and agent harnesses |
| **[NIST-800-218]** | [NIST SP 800-218][NIST-800-218] | Secure Software Development Framework (SSDF v1.1) | Action provability; verifiable context provenance; software supply chain integrity |
| **[NIST-800-63-4]** | [NIST SP 800-63-4][NIST-800-63-4] | Digital Identity Guidelines | Authenticator binding; risk-adaptive persistent checks vs step-up authentication |
| **[NIST-AI-RMF]** | [NIST AI 100-1][NIST-AI-RMF] | Artificial Intelligence Risk Management Framework (AI RMF 1.0) | AI accountability; prompt drift mitigation; tamper-evident decision auditing |

### 13.3 OpenID Foundation Specifications

| Key | Specification | Working Group | Status / Role in Architecture |
|---|---|---|---|
| **[AUTHZEN]** | [AuthZEN 1.0][AUTHZEN] | OpenID AuthZEN WG | Standardized Policy Decision Point (PDP) evaluation API |
| **[APPROVAL]** | [AuthZEN Access Request Approval Profile 1.0][APPROVAL] | OpenID AuthZEN WG | Asynchronous approval, scope matching, and mandate authorization |
| **[VP]** | [OpenID for Verifiable Presentations 1.0 (OpenID4VP)][VP] | OpenID Digital Credentials Protocols WG | Client credential presentation & mandate transmission |
| **[VCI]** | [OpenID for Verifiable Credential Issuance 1.0 (OpenID4VCI)][VCI] | OpenID Digital Credentials Protocols WG | Dynamic issuance of consumer agent delegations |
| **[FED]** | [OpenID Federation 1.0][FED] | OpenID AB/Connect WG | Multilateral trust anchor resolution and accreditation discovery |
| **[SSF]** | [OpenID Shared Signals Framework 1.0 (SSF)][SSF] | OpenID Shared Signals WG | Security Event Token (SET) transmission across administrative domains |
| **[CAEP]** | [OpenID Continuous Access Evaluation Profile 1.0 (CAEP)][CAEP] | OpenID Shared Signals WG | Real-time session revocation, risk signaling, and credential invalidation |
| **[RISC]** | [OpenID Risk Incident Sharing and Coordination 1.0 (RISC)][RISC] | OpenID Shared Signals WG | Cross-domain account compromise and security incident distribution |
| **[CIBA]** | [OpenID Connect Client Initiated Backchannel Authentication (CIBA)][CIBA] | OpenID AB/Connect WG | Out-of-band user step-up authentication and approval prompts |
| **[OIDC]** | [OpenID Connect Core 1.0][OIDC] | OpenID AB/Connect WG | Identity claims and token profiles |

### 13.4 Internet Engineering Task Force (IETF) and W3C Specifications

| Key | Specification | Organization | Purpose |
|---|---|---|---|
| **[SCITT]** | [RFC 9943: SCITT Architecture][SCITT] | IETF SCITT WG | Append-only transparency ledger & Merkle inclusion receipts |
| **[RATS]** | [RFC 9334: RATS Architecture][RATS] | IETF RATS WG | Remote attestation evidence & execution environment claims |
| **[SET]** | [RFC 8417: Security Event Token][SET] | IETF | Standard JWT profile for security events |
| **[HTTP]** | [RFC 9421: HTTP Message Signatures][HTTP] | IETF | Cryptographic signature binding for agent HTTP requests |
| **[DPOP]** | [RFC 9449: OAuth 2.0 DPoP][DPOP] | IETF OAuth WG | Demonstrating Proof-of-Possession at the application layer |
| **[RAR]** | [RFC 9396: OAuth 2.0 Rich Authorization Requests][RAR] | IETF OAuth WG | Fine-grained transaction terms and mandate parameter authorization |
| **[VC]** | [W3C Verifiable Credentials Data Model 2.0][VC] | W3C | Cryptographic credential representations for mandates and identity |
| **[WBA]** | [Web Bot Auth HTTPSig Protocol][WBA] | IETF Web Bot Auth WG | Transport-level bot operator signing and directory discovery |
| **[REFUSAL]** | [Web Bot Auth Verification Outcomes][REFUSAL] | IETF Web Bot Auth WG | Standardized RFC 9457 error details for request refusals |
| **[AAUTH]** | [Agent Authentication (AAuth -11)][AAUTH] | IETF (Dick Hardt) | Autonomous agent authentication, resource tokens, and supervision |
| **[MIA]** | [Merchant Identity Assertions][MIA] | IETF | DNS-anchored merchant identity claims |
| **[DNSID]** | [DNS-bound Agent Identity (DNSID)][DNSID] | IETF | Binding agent identities to accountable domain names |
| **[VI]** | [Verifiable Intent][VI] | Community | Delegated intent and transaction specification |
| **[MC]** | [Mastercard Agent Pay][MC] | Mastercard | Commercial agent acceptance framework (Annex A.4) [MC-FRAMEWORK], [MC-MACHINES] |
| **[OTEL]** | [OpenTelemetry][OTEL] | CNCF | Observability trace correlation |
| **[AAC-OTEL]** | [SCITT AAC OpenTelemetry Profile][AAC-OTEL] | IETF | Distributed agent trace correlation in action records |
| **[ER]** | [Agent Evidence Request][ER] | IETF | Standardized queries for historical evidence |
| **[EB]** | [Agent Disclosure Bundle][EB] | IETF | Selective disclosure packaging for evidence packages |

---

### Reference Links

[VC]: https://www.w3.org/TR/vc-data-model-2.0/
[VCI]: https://openid.net/specs/openid-4-verifiable-credential-issuance-1_0.html
[VP]: https://openid.net/specs/openid-4-verifiable-presentations-1_0.html
[OIDC]: https://openid.net/specs/openid-connect-core-1_0.html
[CIBA]: https://openid.net/specs/openid-client-initiated-backchannel-authentication-core-1_0.html
[FED]: https://openid.net/specs/openid-federation-1_0.html
[SSF]: https://openid.net/specs/openid-sharedsignals-framework-1_0.html
[CAEP]: https://openid.net/specs/openid-caep-1_0.html
[RISC]: https://openid.net/specs/openid-risc-profile-1_0.html
[AUTHZEN]: https://openid.github.io/authzen/
[APPROVAL]: https://openid.github.io/authzen/authzen-access-request-approval-profile-1_0.html
[NIST-800-207]: https://csrc.nist.gov/publications/detail/sp/800-207/final
[NIST-800-207A]: https://csrc.nist.gov/publications/detail/sp/800-207a/final
[NIST-800-218]: https://csrc.nist.gov/publications/detail/sp/800-218/final
[NIST-800-63-4]: https://csrc.nist.gov/publications/detail/sp/800-63/4/draft
[NIST-AI-RMF]: https://csrc.nist.gov/pubs/ai/100/1/final
[MCP]: https://modelcontextprotocol.io/
[WEBMCP]: https://webmachinelearning.github.io/webmcp/
[RAR]: https://www.rfc-editor.org/rfc/rfc9396.html
[DPOP]: https://www.rfc-editor.org/rfc/rfc9449.html
[MAP]: https://frmoretto.github.io/agentic-standards-map/
[ARD-A]: https://datatracker.ietf.org/doc/html/draft-bu-dawn-ard-architecture-00
[ARD-D]: https://datatracker.ietf.org/doc/html/draft-bu-dawn-ard-discovery-00
[AAC]: https://datatracker.ietf.org/doc/html/draft-mih-scitt-agent-action-capsule-06
[EL]: https://datatracker.ietf.org/doc/html/draft-mih-agent-evidence-layer-01
[SETTLEMENT]: https://datatracker.ietf.org/doc/html/draft-mih-agent-settlement-records-01
[AMEP]: https://datatracker.ietf.org/doc/html/draft-stafordtituss-agentic-mandate-evidence-02
[CIGAR]: https://github.com/hashgraph-online/hol-cigar
[TRACE]: https://github.com/agentrust-io/trace-spec
[EL-LIB]: https://actionstate.ai/Evidence_Layer_Library
[AAC-SITE]: https://agentactioncapsule.org/
[AP2-1]: https://ap2-protocol.org/ap2/specification/#merchant
[AP2-2]: https://ap2-protocol.org/ap2/specification/#autonomous-human-not-present
[AP2-3]: https://ap2-protocol.org/ap2/checkout_mandate/#checkout-receipt
[AP2-4]: https://ap2-protocol.org/ap2/payment_mandate/#mandate-schema
[AP2-5]: https://ap2-protocol.org/ap2/payment_mandate/#payment-receipt
[SET]: https://www.rfc-editor.org/rfc/rfc8417.html
[HTTP]: https://www.rfc-editor.org/rfc/rfc9421.html
[WBA]: https://datatracker.ietf.org/doc/draft-ietf-webbotauth-httpsig-protocol/
[UCP]: https://ucp.dev/
[MIA]: https://datatracker.ietf.org/doc/draft-anders-merchant-identity-assertions/
[DNSID]: https://datatracker.ietf.org/doc/draft-ihsanullah-dnsid/
[AAUTH]: https://datatracker.ietf.org/doc/html/draft-hardt-oauth-aauth-protocol-11
[VI]: https://verifiableintent.org/
[MC]: https://www.mastercard.com/global/en/business/artificial-intelligence/mastercard-agent-pay.html
[MC-FRAMEWORK]: https://www.mastercard.com/us/en/news-and-trends/stories/2025/agentic-commerce-framework.html
[MC-MACHINES]: https://www.mastercard.com/us/en/business/artificial-intelligence/mastercard-agent-pay/agent-pay-for-machines.html
[RATS]: https://www.rfc-editor.org/rfc/rfc9334.html
[SCITT]: https://www.rfc-editor.org/rfc/rfc9943.html
[OTEL]: https://opentelemetry.io/
[ER]: https://datatracker.ietf.org/doc/draft-mih-agent-evidence-request/
[EB]: https://datatracker.ietf.org/doc/draft-mih-zhang-agent-disclosure-bundle/
[AAC-OTEL]: https://datatracker.ietf.org/doc/draft-palanisamy-scitt-aac-otel/
[REFUSAL]: https://datatracker.ietf.org/doc/draft-suresh-webbotauth-verification-outcome/

---

**Design principle:** Discovery is not admission; admission is not consent; consent is not execution; execution is not settlement; settlement is not fulfillment; evidence integrity is not evidence truth. Continuity evaluation assesses authority invariants from verified evidence (see Annex A and B), and signal distribution enables scoped reevaluation without replacing the local decision or enforcement boundary.
