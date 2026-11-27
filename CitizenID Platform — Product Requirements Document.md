# CitizenID Platform — Product Requirements Document

Nov 24, 2026 · @Phee

## Executive Summary

CitizenID is a national identity-anchored platform that transforms a government-issued ID into a living digital profile — powering secure, consent-driven data sharing between citizens and institutions. Banks, landlords, insurers, schools, courts, and businesses query a single verified identity to onboard users, assess risk, and transact in seconds. The citizen remains in full control: every access is scoped, time-limited, and monitored in real time.

| Attribute | Value |
| --- | --- |
| Product type | B2G2C Identity-as-a-Service (IDaaS) platform |
| Primary market | Nigeria (expandable to any country with a national ID) |
| Core asset | National ID (NIN / equivalent) as the trust anchor |
| Revenue model | API calls per institution, SaaS tiers, transaction fees on wallet |
| Regulatory frame | NDPR (Nigeria), CBN Open Banking, NITDA guidelines |

## Problem Statement

Identity verification in Africa and many emerging markets is fragmented, paper-dependent, and ripe for fraud. Each institution re-verifies the same citizen from scratch, introducing weeks of delay and enormous compliance cost. Citizens have no visibility into how their data is used or shared.

**Key pain points by stakeholder:**

| Stakeholder | Pain today |
| --- | --- |
| Landlord / property manager | Cannot reliably screen tenant payment history or rental default risk |
| Bank / BNPL lender | Credit scoring is thin-file; no unified view of micro-loan defaults |
| Insurer | Traffic fine and criminal history not accessible; premiums are poorly priced |
| School / court / employer | Onboarding requires physical documents, prone to forgery |
| Police / law enforcement | No digital criminal profile linkage to a verifiable national ID |
| Citizen | No control, no visibility — data shared without knowledge or consent |

## Vision & Goals

**Vision:** Every citizen's national ID becomes a portable, consent-managed trust score that any institution can verify in under 3 seconds — and that the citizen can revoke at any moment.

**Strategic Goals (12-month horizon):**

1. Launch Identity Core with NIN linkage, digital ID card, and QR verification for 3 pilot institutions.
2. Go live with the Citizen Consent Portal — temporal access grants, real-time usage dashboard, and data revocation.
3. Launch the Micro-Wallet (₦50,000 cap) with transport and food merchant integrations in 2 cities.
4. Activate the Trust Score Engine covering tenancy history, BNPL repayment, and micro-loan defaults.
5. Onboard 5 banks or MFBs for credit score API access and 3 insurance partners for traffic-fine premium pricing.
6. Ship the Institution API portal (sandbox + production) with self-serve onboarding for businesses.

**Success Metrics:**

| Metric | Target (Month 12) |
| --- | --- |
| Verified citizen profiles | 100,000 |
| Active institution API consumers | 25 |
| Avg. verification response time | < 3 seconds |
| Consent grants issued | 500,000 |
| Wallet monthly transaction volume | ₦2.5 billion |
| Data revocation requests resolved | 100% within 24 hours |

## Stakeholders & User Personas

**Citizens (ID Owners)**

- *Chidi, 28, Lagos gig worker* — uses BNPL to buy phone, pays in installments, needs rental verification for new flat. Wants one app that shows him his score and who has accessed his data.
- *Amaka, 42, civil servant* — rents out two properties and wants instant tenant screening without calling former landlords.

**Institutions (API Consumers)**

| Type | Use case on the platform |
| --- | --- |
| Commercial bank / MFB | Credit score lookup, micro-loan eligibility, KYC instant onboarding |
| Landlord / property manager | Tenant scoring: tenancy history + credit score + BNPL default rate |
| Insurance company | Traffic fine history API for motor premium pricing |
| Police / government | Criminal profile lookup (restricted, court-ordered access only) |
| School / university | Student onboarding: identity + prior academic record verification |
| Court / judicial body | Identity confirmation for case filing; criminal record submission |
| Employer / HR platform | Background check: ID, work history, criminal clearance |
| Transport / food merchants | Wallet acceptance integration |

**Platform Operators (Internal)**

- Compliance officer — monitors institution access logs, flags anomalies.
- API support engineer — manages institution onboarding, sandbox access.
- Data protection officer — oversees NDPR compliance, handles citizen revocation requests.

## Core Architecture Overview

The platform is built as a layered API-first system. The Identity Core is the trust anchor for every downstream module.

| Layer | Components | Purpose |
| --- | --- | --- |
| Identity Core | NIN/biometric linkage, ID card, QR seal | Single source of verified truth |
| Consent Engine | Temporal access grants, usage log, revocation | Citizen controls all data flow |
| Trust Score Engine | Credit score aggregator, tenancy score, BNPL/loan default index | Risk signal for institutions |
| Micro-Wallet | Wallet ledger, merchant SDK, spending limits | Payments up to ₦50,000 |
| Micro-Loan Engine | Loan eligibility, disbursement, repayment tracking | Credit access via score |
| Institution API Gateway | REST/GraphQL APIs, sandbox, rate limits, billing | Institution access layer |
| Citizen App | iOS/Android/Web — profile, consent dashboard, wallet, notifications | Citizen-facing interface |
| Admin & Compliance Portal | Access logs, anomaly detection, DPO tooling | Platform governance |

**Data flow principle:** Institutions never store raw identity data. Every query is a real-time call to the platform that returns a verified signal (score, boolean, masked field) — not a copy of the citizen's record. Raw PII (name, NIN, biometrics) is never sent over the institution API.

## Module 1: Identity Core & Consent Engine

### Identity Core

The Identity Core links a citizen's government-issued ID (NIN in Nigeria) to a platform-generated CitizenID Profile. It is the trust anchor for all downstream modules.

**Functional Requirements:**

| ID | Requirement |
| --- | --- |
| IC-01 | Citizen registers using NIN; platform verifies against NIMC database via API |
| IC-02 | Biometric liveness check (selfie + NIN photo match) during onboarding |
| IC-03 | Platform issues a unique CitizenID (UUID), a digital ID card (PDF + QR), and a shareable QR code |
| IC-04 | QR scan by any institution returns: verified name, masked NIN (last 4), photo, and consent status only |
| IC-05 | ID card is cryptographically signed; tampering invalidates the QR check |
| IC-06 | Citizen can update contact info (phone, email, address) with re-verification |
| IC-07 | Multi-factor authentication: biometric + OTP for all sensitive actions |

### Consent Engine

The Consent Engine is the mechanism by which the ID owner grants, scopes, and revokes data access to any institution.

**Functional Requirements:**

| ID | Requirement |
| --- | --- |
| CE-01 | Citizen can create a Consent Grant targeting any registered institution |
| CE-02 | Grant must specify: institution, data segments allowed (e.g., tenancy score only), access duration (one-time / 1-day / 30-day / 1-year / permanent) |
| CE-03 | Grant is activated only after citizen confirms via OTP or biometric |
| CE-04 | Institution receives a time-bound signed token; expired tokens are rejected by the API gateway |
| CE-05 | Citizen app shows real-time log: who accessed what data, timestamp, and data segment queried |
| CE-06 | Citizen can revoke any active grant instantly; institution is notified and token is blacklisted |
| CE-07 | Institutions can request access (pull model); citizen receives push notification to approve or deny |
| CE-08 | Consent grants are immutable audit records — a revoked grant shows revoked status, not deleted |
| CE-09 | Bulk export of consent history available to citizen in PDF or JSON for legal purposes |

## Module 2: Trust & Credit Score Engine

The Trust Score Engine aggregates signals from partner banks, MFBs, landlords, BNPL providers, and traffic authorities to produce a composite CitizenTrust Score (0–1000). The score is not a single number — it is a segmented profile exposed to institutions only via consented, permissioned API calls.

### Score Segments

| Segment | Signal sources | Used by |
| --- | --- | --- |
| **Financial Credit Score** | Bank transaction history, loan repayment, CBN credit bureau data | Banks, MFBs, BNPL providers |
| **Tenancy Score** | Landlord star ratings (1–5), rent payment history, rental defaults | Landlords, property managers |
| **BNPL & Micro-loan Index** | BNPL repayment rate, micro-loan default count, outstanding loans | Lenders, BNPL providers |
| **Traffic Risk Index** | Traffic fine count, severity, payment status, accident records | Motor insurers, FRSC |
| **Criminal Risk Flag** | Arrest record, conviction status, bail conditions | Police (court-ordered only), gov. agencies |

### Functional Requirements

| ID | Requirement |
| --- | --- |
| SC-01 | Financial score is computed by aggregating partner bank statements and CBN credit bureau data via open banking APIs |
| SC-02 | Tenancy score is built from landlord-submitted ratings (star 1–5) + payment history; each rating is timestamped and landlord-verified |
| SC-03 | BNPL and micro-loan index is updated within 24 hours of a payment event from any connected lender |
| SC-04 | Traffic fine index is updated via FRSC/state traffic management authority API; unpaid fines lower the index |
| SC-05 | Criminal flag is accessible only to police and judicial institutions with a platform-issued court-order token; standard institution API does not expose this segment |
| SC-06 | Citizen can view their full score breakdown in the app at any time |
| SC-07 | Citizen can dispute a score data point; the platform notifies the submitting institution and freezes the disputed data point for 30 days pending resolution |
| SC-08 | Score is versioned: institutions see the score as it was at the time of their consented query (audit trail) |
| SC-09 | Each score segment is exposed independently via separate API endpoints — an insurer can call Traffic Risk Index without seeing Financial Credit Score |

## Module 3: Micro-Wallet & Micro-Loan System

### Micro-Wallet

The CitizenID Wallet is a low-KYC, identity-anchored e-wallet for everyday micro-transactions — transport, food, utilities — with a hard balance cap of ₦50,000 to stay within CBN Tier 1 wallet regulations.

| ID | Requirement |
| --- | --- |
| WL-01 | Wallet is provisioned automatically on identity verification; NIN is the KYC document |
| WL-02 | Maximum wallet balance: ₦50,000. Daily spend limit: ₦20,000 (configurable by citizen, up to max) |
| WL-03 | Funding via bank transfer, USSD, debit card, or agent cash-in |
| WL-04 | Payments via QR code, NFC tap, or CitizenID shortcode at merchant terminals |
| WL-05 | Merchant SDK (REST) for integration into POS, mobile apps, and transport ticketing systems |
| WL-06 | Every transaction is linked to the CitizenID and contributes to the BNPL/micro-loan index |
| WL-07 | Citizen receives push notification on every debit and credit within 5 seconds |
| WL-08 | Full transaction history available in the app with export to PDF/CSV |
| WL-09 | Wallet can be frozen by the citizen instantly from the app (e.g., phone stolen) |

### Micro-Loan Engine

Micro-loans are disbursed directly into the CitizenID Wallet based on the citizen's composite Trust Score. Partner MFBs and fintechs provide liquidity; the platform provides the eligibility signal and repayment tracking.

| ID | Requirement |
| --- | --- |
| ML-01 | Loan eligibility computed from Trust Score: minimum score of 400 required for the lowest tier |
| ML-02 | Loan tiers: ₦5,000 / ₦15,000 / ₦30,000 / ₦50,000 — higher score unlocks higher tier |
| ML-03 | Disbursement into CitizenID Wallet within 60 seconds of approval |
| ML-04 | Repayment auto-deducted from wallet on the due date; citizen receives 3-day advance reminder |
| ML-05 | Missed repayment is logged to the BNPL & Micro-loan Index and lowers the score within 24 hours |
| ML-06 | Citizen cannot hold more than one outstanding micro-loan at a time on the platform |
| ML-07 | Partner MFBs access the loan application queue via the Institution API; disbursement and repayment data flows back to the platform |
| ML-08 | Loan terms (rate, duration) are set by the partner institution, displayed clearly before citizen accepts |

## Module 4: Institution Integrations

Institutions access the platform via a versioned REST API with OAuth 2.0 + signed JWT authentication. Each institution is onboarded through a self-serve portal, undergoes KYB (Know Your Business) verification, and is assigned a scoped API key that reflects only the data segments they are licensed to query.

### Institution API — Endpoint Summary

| Endpoint | Method | Access | Description |
| --- | --- | --- | --- |
| `/v1/identity/verify` | POST | All institutions | Verify a CitizenID or QR token; returns name, photo, and consent status |
| `/v1/score/financial` | GET | Banks, MFBs, BNPL | Returns composite financial credit score (0–1000) |
| `/v1/score/tenancy` | GET | Landlords, PMs | Returns tenancy score, landlord star rating history, default count |
| `/v1/score/bnpl` | GET | BNPL, lenders | Returns BNPL repayment rate, outstanding loans, default index |
| `/v1/score/traffic` | GET | Insurers, FRSC | Returns traffic fine count, severity, payment status |
| `/v1/score/criminal` | GET | Police / judicial only | Returns criminal flag; requires court-order token + platform compliance review |
| `/v1/consent/request` | POST | All institutions | Requests citizen consent for a specified data segment and duration |
| `/v1/onboard/instant` | POST | Schools, courts, employers | Submits onboarding request; citizen receives OTP to approve prefilled form |
| `/v1/wallet/pay` | POST | Merchants (wallet SDK) | Initiates a wallet debit from citizen; requires citizen confirmation |

### Institution Onboarding Requirements

| Step | Requirement |
| --- | --- |
| 1. Business registration | Valid CAC registration number required |
| 2. KYB | Directors' IDs verified against CitizenID platform |
| 3. Use-case declaration | Institution declares which data segments they will query and why |
| 4. Data processing agreement | Institution signs platform DPA (aligned to NDPR) |
| 5. Sandbox access | 30-day sandbox with synthetic data before production key |
| 6. Rate limit tier | Assigned based on institution type: 100/min (SME), 1,000/min (bank), 10,000/min (government) |

## Module 5: Data Sovereignty & Privacy Controls

The citizen is the data principal. The platform enforces this technically, not just contractually: institutions receive signals, not copies of data. All PII is encrypted at rest (AES-256) and in transit (TLS 1.3), and stored exclusively within Nigerian jurisdiction.

### Citizen Data Controls — Functional Requirements

| ID | Requirement |
| --- | --- |
| DS-01 | Citizen can view, in the app, every institution that has ever queried their profile, with timestamp and data segment accessed |
| DS-02 | Citizen can revoke any active consent grant at any time; the institution's access token is immediately invalidated |
| DS-03 | Citizen can request full data deletion (right to erasure); platform deletes all data except legally mandated records within 30 days |
| DS-04 | Citizen can download a full copy of their CitizenID profile data in JSON or PDF |
| DS-05 | Citizen can toggle individual data segments off globally (e.g., disable criminal record sharing entirely, regardless of consent grants) |
| DS-06 | Citizen receives a push notification within 60 seconds of any institution querying their profile |
| DS-07 | Citizen can dispute any data point in their Trust Score profile; disputed data points are flagged and not served to institutions during the dispute window |

### Institutional Data Obligations

| Obligation | Mechanism |
| --- | --- |
| No data storage of citizen records | Enforced via API design — only signals returned, not raw records |
| No cross-purpose use | Declared use-case at onboarding; API key scope is technically restricted to declared segments |
| Breach notification | Institutions must notify platform within 72 hours of a data incident |
| Annual compliance audit | Required for institutions with Tier 2 (bank-level) or higher API access |
| Access log retention | Platform retains institution access logs for 7 years for regulatory audit |

## Additional Feature Ideas

The following features extend the platform's value and defensibility, ranked by impact for a Phase 2 / Phase 3 roadmap.

**CitizenID Tax Compliance Badge** — A verified badge indicating the citizen has filed taxes for the current year. Integrates with FIRS API. Institutions query the badge without seeing tax details; it unlocks faster loan tiers and visa processing.

**Health Coverage Status Layer** — NHIS linkage that lets hospitals verify patient insurance coverage at admission. Citizen links multiple plans (HMO, group insurance) under one CitizenID.

**Diaspora Identity Bridge** — Citizens abroad link their NIN to a diaspora CitizenID for remote property rental, investment accounts, and business registration without physical presence. KYC done once, valid permanently.

**Digital Will and Next-of-Kin Registry** — Citizens register a legally-bound digital will and next-of-kin. On verified death registration, the platform triggers heir notification and estate transfer workflows.

**Academic and Professional Credential Vault** — Degrees, NYSC discharge certificates, and professional licences (COREN, NBA, NMA) are issued directly by awarding bodies via API and stored in the citizen's profile. Institutions verify credentials in one API call — no forgery possible.

**Driver Behaviour and Telematics Score** — Integration with vehicle telematics providers. Safe driving behaviour feeds into the Traffic Risk Index and reduces motor premiums in real time.

**CitizenID as Passwordless SSO** — Any third-party app offers Login with CitizenID — a verified, biometric-backed OAuth flow. Citizens get one login for all Nigerian digital services; enterprises eliminate credential fraud.

**Merchant Trust Score for Business Owners** — Entrepreneurs link their CAC registration to their CitizenID. A Business CitizenTrust Score built from payment history, tax compliance, and customer reviews enables faster bank credit and trust badges on e-commerce platforms.

**AI Financial Coaching** — In-app AI coach reads wallet patterns and score trends to surface concrete actions: pay an outstanding fine to lift the Traffic Risk Index by 40 points, or complete three on-time repayments to unlock the next loan tier.

**Offline Verification via USSD** — A USSD flow (\*CitizenID#) lets institution agents verify identity and query a score tier by entering a shortcode. Critical for rural coverage and agent banking networks where smartphones are unavailable.

## Non-Functional Requirements, Compliance & Risks

### Non-Functional Requirements

| Category | Requirement |
| --- | --- |
| **Performance** | Identity verification API p99 latency < 3 seconds; wallet transaction settlement < 5 seconds |
| **Availability** | 99.9% uptime for Identity Core and Consent Engine; 99.5% for wallet and score APIs |
| **Scalability** | Platform must handle 10 million citizen profiles and 50,000 concurrent API requests at launch target |
| **Security** | AES-256 encryption at rest; TLS 1.3 in transit; HSM-backed signing keys for ID cards and tokens |
| **Data residency** | All PII stored exclusively on servers within Nigeria |
| **Auditability** | Immutable, append-only audit log for all consent events, institution queries, and score changes |
| **Accessibility** | Citizen app WCAG 2.1 AA compliant; USSD fallback for feature-phone users |
| **Disaster recovery** | RPO 1 hour; RTO 4 hours; active-passive failover across two Nigerian data centre regions |

### Regulatory Compliance

| Regulation | Obligation |
| --- | --- |
| NDPR 2019 (Nigeria) | Consent before data processing; citizen right to access, correct, and delete data |
| CBN Open Banking Policy | Bank transaction data accessed only via licensed Open Banking APIs with customer consent |
| CBN eWallet Guidelines | Wallet KYC tier (Tier 1 — NIN only), ₦50,000 balance cap, ₦200,000 daily cumulative limit |
| NITDA Data Protection | Data localisation; mandatory Data Protection Impact Assessment for high-risk processing |
| FRSC / State Traffic Auth. | Traffic data access requires signed MOU with FRSC and participating state agencies |
| NPC Guidelines | Criminal record data accessible only via court order; civilian access is prohibited |

### Key Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| NIMC API unavailability delays NIN verification | High | High | Cache verified NIN results (TTL 30 days); manual review fallback queue |
| Institution API misuse (querying beyond declared use-case) | Medium | High | Technically scoped API keys; anomaly detection on query patterns; monthly audit |
| Score manipulation by fraudulent landlord ratings | Medium | High | Landlord identity verification required; citizen can dispute ratings within 30 days |
| CBN regulatory change to wallet limits | Medium | Medium | Modular wallet config; limits stored as environment variables, not hard-coded |
| Citizen data breach at institution side | Low | Critical | Institutions receive signals only — no raw PII to breach; API logging and alerting |
| Low citizen adoption due to data trust deficit | High | High | Transparent consent UI; in-app data-use audit trail; public trust campaign |
