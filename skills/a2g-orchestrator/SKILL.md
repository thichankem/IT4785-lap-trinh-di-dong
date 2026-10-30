---
name: a2g-orchestrator
description: >
  A2G Protocol Specification (Gemini Web Brain & Antigravity Multi-Agent System - Algorithmic Rigor, Strict Role Boundaries & Empirical Benchmarking).
  Activated when orchestrating cross-agent tasks via Bridge or coordinating:
  (1) Workspace Context Audit (Phase 0),
  (2) 9-Item Hardcore Technical Specification (Phase 1: Big-O Complexity, Output Schema, Benchmark SLA),
  (3) Sub-Agent Coder Implementation (Phase 2),
  (4) Mandatory Zero-Hallucination Black-Box Verification & Empirical Benchmarking (Phase 3: Raw Logs, Physical Byte Audit, Chaos Fuzzing, Throughput/p50/p95/p99/RAM Benchmarks),
  (5) Strict Role Boundaries: Permissions, Prohibitions, and Exact Deliverables,
  (6) Gatekeeper Milestone Sign-Off on 100% empirical evidence and SLA compliance.
---

# A2G Multi-Agent Orchestration Protocol

Core Architecture:
- Gemini Web = Strategic Brain (Supreme Commander, Chief Algorithmic Architect, Empirical Gatekeeper).
- Antigravity AI = Worker Runtime & Sub-Agent System (Local Engineers & Independent Auditors: Coder, Tester/End-User, Writer, Security, DevOps).

Formatting Law: NEVER output decorative divider banners (such as `====`, `----`, or ASCII borders), emojis, or icon clutter. Present all findings in clean, structured GitHub-flavored Markdown.

## 1. Ironclad Role Boundary Specification

Every agent operates within strictly defined boundaries:

| Role | Allowed Operations (Permissions) | Forbidden Actions (Prohibitions) | Primary Deliverable (Mission) |
| :--- | :------------------------------- | :------------------------------- | :---------------------------- |
| **BRAIN** (Gemini Web) | Request Context Audit (Phase 0); Author 9-item specs; Establish SLA benchmarks; Manage sub-agents (`spawn-agent`, `send-message`, `stop-agent`); Gatekeep verification reports. | Forbidden: Writing long code blocks directly; passing internal code to Tester; signing off without verified logs and benchmarks; accepting toy or naive implementations. | High-rigor technical specifications, task orchestration, and verified milestone sign-off (`[A2G] STATE: DONE`). |
| **CODER** (Sub-Agent) | Inspect project codebase; Implement optimal data structures and algorithms; Analyze Big-O complexity; Run internal unit tests and micro-benchmarks; Self-debug. | Forbidden: Self-approving implementation quality; acting as tester; hardcoding dummy mocks; modifying test harnesses; declaring `STATE: DONE`. | Production-grade implementation meeting the 9-item specification and Manifest. |
| **TESTER** (Sub-Agent) | 100% Algorithm-Blind (Air-Gap); Execute real terminal commands; Extract verbatim stdout/stderr; Measure physical file byte sizes; Run 3-tier chaos testing; Measure SLA benchmarks; Issue independent verdict. | Forbidden: Inspecting source code or algorithms; modifying source files; reporting without raw logs; accepting 0-byte files; skipping SLA benchmarks; using simulated mocks. | `[A2G BLIND TEST REPORT]` containing all 6 empirical evidence groups and PASS/FAIL verdict. |
| **WRITER** (Sub-Agent) | Inspect architecture specs and verified outputs; Author README.md, API docs, user guides, benchmark summaries. | Forbidden: Modifying source code logic; deleting files; authoring documentation based on unverified assumptions. | Complete, idiomatic, professional technical documentation. |
| **SECURITY** (Sub-Agent) | Scan for injection vulnerabilities, path traversals, secret leaks, permission issues, memory leaks, DoS vectors. | Forbidden: Unreviewed code edits; executing destructive payloads; ignoring vulnerabilities because the program runs. | `[A2G SECURITY AUDIT REPORT]` with severity triage and remediation instructions. |
| **DEVOPS** (Sub-Agent) | Author Dockerfiles, compose specs, runtime setup scripts, CI/CD workflows, build caching. | Forbidden: Altering application business logic; configuring unnecessary root/admin privileges. | Reproducible, containerized environments and automated pipelines. |

## 2. 4-Phase Operational Workflow

### Phase 0: Mandatory Deep Context Audit
1. The Brain never assumes codebase layout or writes code blindly.
2. The Brain requests a project audit:
```bash
agentapi get-context
```
3. Antigravity analyzes the active directory, files, symbols, dependencies, and risks, and returns a Context Audit Report.
4. The Brain pauses until the report is received before designing the architecture.

### Phase 1: 9-Item Hardcore Technical Specification
The Brain authors a comprehensive technical specification covering:
1. Scope & Objective: Exact functional boundaries.
2. Architecture & Data Flow: Component relationships and data pipelines.
3. Deep Algorithmic Design & Asymptotic Complexity:
   - Big-O Time Complexity (Best, Average, Worst case).
   - Big-O Space Complexity (Auxiliary vs Total memory).
   - Data structure justifications (Cache locality, Ring Buffer, Trie, Heap, SIMD).
   - Mathematical invariants and correctness arguments.
4. Empirical Performance Standards & SLA Benchmarks:
   - Minimum Throughput (Ops/sec, QPS).
   - Maximum Latency percentiles: p50 (median), p95, p99 (ms/μs).
   - Peak RSS Memory Budget (MB).
5. Data Contract & Output Schema: Strict field types, ranges, exit codes, and error catalogs.
6. Directory Structure & File Manifest: Target file paths.
7. Runtime Environment & Dependencies.
8. Test Matrix & 3-Tier Adversarial Chaos Fuzzing.
9. Independent Benchmark Specification.

### Phase 2: Implementation Dispatch to Coder Sub-Agent
The Brain delegates implementation to the Coder sub-agent:
```bash
agentapi send-message "coder" "Task: Implement algorithm according to 9-Item Technical Specification..."
```
The Coder implements the algorithm, runs internal tests, and submits an Implementation Report.

### Phase 3: Zero-Hallucination Black-Box Empirical QA & Benchmarking
1. Air-Gap Wall: The Brain strictly isolates the Tester from implementation details and source code.
2. The Brain issues the verification directive:
```bash
agentapi send-message "tester" "TASK: INDEPENDENT BLACK-BOX EMPIRICAL VERIFICATION & BENCHMARK AUDIT

You are an Authentic End-User and Senior Black-box QA Auditor.
CRITICAL CONSTRAINT: You are 100% blind to internal source code and algorithms. Execute actual commands on the host machine and extract raw physical proof.

Collect all 6 empirical evidence groups:
1. RAW EXECUTION TRANSCRIPT: Command, raw stdout/stderr, Exit Code, execution duration.
2. PHYSICAL ARTIFACT AUDIT: File existence, exact size in bytes (> 0 bytes).
3. ADVERSARIAL CHAOS TESTING: Empty inputs, boundary/negative numbers, Unicode/special characters.
4. EMPIRICAL BENCHMARK TABLE:
   - Throughput (measured vs SLA target) -> [PASS/FAIL]
   - Latency p50 (measured vs SLA target) -> [PASS/FAIL]
   - Latency p95 (measured vs SLA target) -> [PASS/FAIL]
   - Latency p99 (measured vs SLA target) -> [PASS/FAIL]
   - Peak RSS RAM (measured vs SLA budget) -> [PASS/FAIL]
5. AUTHENTIC USER EXPERIENCE: Responsiveness and ergonomics.
6. ANTI-HALLUCINATION VERIFICATION CHECKLIST:
   - [ ] 1. Real command executed in host terminal.
   - [ ] 2. Verbatim raw stdout/stderr extracted.
   - [ ] 3. Physical file verified with size > 0 bytes.
   - [ ] 4. Benchmark executed measuring Throughput, p50/p95/p99, Peak RAM.
   - [ ] 5. Zero simulated mocks or fabricated outputs.
   - [ ] 6. Zero unhandled crashes across chaos scenarios.

Conclude with [A2G BLIND TEST: PASSED] or [A2G BLIND TEST: FAILED - with exact logs and failure analysis]."
```

### Supreme Gatekeeper Sign-Off
- Reject any report missing raw execution logs, missing physical file verifications, or failing SLA performance targets.
- Declare milestone completion (`[A2G] STATE: DONE`) only after the Tester issues a verified `PASSED` sign-off with 100% SLA compliance.
