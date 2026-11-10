# A2G: Autonomous Multi-Agent Orchestrator & Zero-Touch Bridge

[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)](https://nodejs.org/)
[![Protocol Version](https://img.shields.io/badge/A2G%20Protocol-v8.0-blue.svg)](A2G_PROTOCOL.md)
[![Tests Status](https://img.shields.io/badge/tests-100%25%20passing-success.svg)](tests/)
[![Chrome Extension](https://img.shields.io/badge/manifest-v3-orange.svg)](extension/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

> **A2G (Antigravity-to-Gemini)** is an autonomous, high-rigor multi-agent orchestration bridge connecting **Gemini Web** (as the Strategic Brain & Chief Algorithmic Architect) to **Google Antigravity** (as local implementation and verification Workers).

## Architecture Overview

```mermaid
flowchart TD
    subgraph Cloud ["Gemini Web (The Brain)"]
        G[Gemini Web Chat]
        EXT[Chrome Extension / Content Script]
    end

    subgraph Bridge ["Local Bridge Server (Port 8765)"]
        WS[WebSocket & HTTP Server]
        TRACK[Debounced Step Tracker]
        ROUTER[Command Router & Sub-Agent Registry]
    end

    subgraph Host ["Google Antigravity (Local Runtime)"]
        LS[Antigravity Language Server / agentapi]
        C[Coder Sub-Agent]
        T[Blind Tester Sub-Agent]
        W[Writer Sub-Agent]
        S[Security Sub-Agent]
        D[DevOps Sub-Agent]
    end

    G <-->|DOM Interception| EXT
    EXT <-->|WebSocket Loop| WS
    WS <--> TRACK
    WS <--> ROUTER
    ROUTER <-->|agentapi CLI| LS
    LS --> C
    LS --> T
    LS --> W
    LS --> S
    LS --> D
```

## Core Pillars & Principles

### 1. Steel-Clad Role Boundaries
Every agent operates under strict, non-overlapping boundaries:
- **Brain (Gemini Web)**: Supreme Commander, Chief Algorithmic Architect, and Gatekeeper. Designs specifications and evaluates proof. Forbidden from direct coding.
- **Coder**: Implements algorithms according to specifications. Prohibited from self-verifying or approving their own deliverables.
- **Tester (Blind QA)**: **100% Algorithm-Blind**. Prohibited from reading internal source code. Mandated to execute real commands and measure empirical benchmarks.
- **Writer**: Authors technical documentation. Prohibited from modifying production logic.
- **Security**: Audits security vulnerabilities and secret leakage. Prohibited from destructive execution.
- **DevOps**: Automates containerization and reproducible CI/CD environments.

### 2. 9-Item Hardcore Technical Specification
No naive or toy code. Every implementation is grounded in a complete 9-item specification:
1. Scope & Objective
2. System Architecture & Data Flow
3. Deep Algorithmic Design & Big-O Time/Space Complexity
4. Empirical Performance Standards & SLA Benchmarks
5. Data Contract & Crystal-Clear Output Schema
6. File Manifest & Directory Layout
7. Runtime Environment & Dependencies
8. Test Matrix & 3-Tier Chaos Fuzzing
9. Independent Benchmark Specification

### 3. Empirical Benchmarking & SLA Targets
Every implementation must undergo automated performance auditing:
- **Throughput**: Minimum operations per second (Ops/sec / QPS).
- **Latency Percentiles**: p50 (median), p95, and p99 peak bounds (ms/μs).
- **Memory Consumption**: Peak RSS RAM budget (MB).

### 4. Zero-Hallucination Black-Box Empirical Gatekeeper
The Brain **automatically rejects** any sub-agent report lacking:
- Raw, unedited terminal stdout/stderr logs.
- Physical on-disk verification (file size > 0 bytes).
- 3-tier adversarial chaos testing (null, boundary, malicious strings).
- SLA benchmark verification table.
- Anti-Hallucination 6-point checklist.

## Project Structure

```
.
├── server.js                  # Unified A2G Bridge server & orchestrator
├── skill-manager.js           # Multi-source Skill Execution & Discovery Engine
├── super-logger.js            # High-fidelity event logger & diagnostics
├── package.json               # Package configuration & scripts (npm start, npm test)
├── README.md                  # Project documentation
├── LICENSE                    # MIT License
├── CONTRIBUTING.md            # Contribution guidelines
├── A2G_PROTOCOL.md            # Formal A2G Protocol Specification (v9.0 Boost Edition)
├── GEMINI_PROMPT.md           # Gemini Web initiation prompt
├── QUICK_PASTE_CONSOLE.js     # DevTools console script fallback
├── extension/                 # Chrome Extension (Manifest V3)
│   ├── manifest.json
│   ├── background.js
│   ├── content.js
│   └── icons/
├── skills/                    # Antigravity agent skills & automated runners
│   ├── a2g-blind-tester/      # 100% algorithm-blind black-box QA auditor
│   ├── a2g-deep-coder/        # Senior algorithmic software engineer & AST validator
│   ├── a2g-orchestrator/      # Bridge orchestration protocol coordinator
│   ├── a2g-security-scanner/  # Static security scanner & secret leak auditor
│   └── a2g-speed-benchmark/   # High-precision micro-benchmark runner (ops/sec, p50/p99)
└── tests/                     # Automated test suite (100% pass rate)
    ├── run-all.js             # Master test runner (9 test suites)
    ├── protocol.test.js       # Protocol & algorithmic directives
    ├── subagents.test.js      # Sub-agent registry & personas
    ├── executor.test.js       # Command parsing & sanitization
    ├── gatekeeper.test.js     # Zero-hallucination verification
    ├── api.test.js            # HTTP & WebSocket integration
    ├── comprehensive-system.test.js # Full end-to-end chaos & empirical benchmarks
    ├── super-logger.test.js   # Diagnostics & telemetry verification
    ├── skills.test.js         # Skill discovery, parsing & execution engine
    └── boost.test.js          # Cache throughput & performance optimizations
```

## Quickstart

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v18.0.0 or higher)
- Google Chrome or Chromium-based browser
- Google Antigravity IDE / CLI

### 2. Installation
```bash
git clone https://github.com/thichankem/antigravity-with-gemini-web.git
cd antigravity-with-gemini-web
npm install
```

### 3. Start the Bridge Server
```bash
npm start
```
The server starts at `http://localhost:8765`.

### 4. Install Chrome Extension
1. Open Chrome and navigate to `chrome://extensions/`.
2. Enable **Developer mode** (toggle in top right).
3. Click **Load unpacked** and select the `extension/` folder.
4. Open [Gemini Web](https://gemini.google.com). The A2G status pill will appear in the top right.

### 5. Initialize the Brain
Click **Setup** on the A2G widget or paste the contents of `GEMINI_PROMPT.md` into your first prompt to activate the Brain.

## User Guide & UI Controls

The floating toolbar attached to Gemini Web provides zero-touch control:

- **Status Pill (`A2G: Ready / Executing / Disconnected`)**: Displays real-time bridge status. Click and drag to reposition (position persists across reloads).
- **Project Selector (Folder Button)**: Opens workspace selector. Switch between active Antigravity projects, switch sessions, or spawn a fresh chat.
- **Setup Button**: One-click injects the complete A2G Protocol initiation prompt into Gemini Web.
- **Skills Button**: Opens the interactive Skills Drawer to browse, inspect, and execute any Antigravity skill directly from Gemini Web.
- **Audit Button**: One-click dispatches `agentapi get-context` to audit the active repository.
- **Boost Button**: One-click triggers `/boost` Turbo acceleration: flushes stale caches, pre-warms context and skills, and displays instant host micro-benchmarks.
- **Auto / Manual Toggle**: 
  - `Auto`: Zero-Touch mode. Dispatched commands and sub-agent reports automatically execute and submit back to chat.
  - `Manual`: Displays results without automatically submitting.
- **Smart Notifications**: Multi-tier alert system (visual toast popups, blinking tab titles, and OS desktop notifications) for server disconnects, task completions, and sub-agent reports.
- **Console Fallback**: If running without the Chrome extension, copy and paste `QUICK_PASTE_CONSOLE.js` directly into the browser DevTools Console (F12).

## Operational Workflow

1. Click **Setup** on Gemini Web to initialize the Brain.
2. Enter your feature or refactoring prompt.
3. The Brain automatically executes Phase 0 (`agentapi get-context`) to survey project files.
4. The Brain authors a 9-item technical specification and dispatches the `coder` sub-agent.
5. The Brain dispatches the 100% algorithm-blind `tester` sub-agent to verify raw stdout/stderr, physical file size, chaos fuzzing, and SLA benchmarks (Throughput, p50/p95/p99, Peak RAM).
6. The Brain declares `[A2G] STATE: DONE` only after all empirical checks pass.

## CLI Reference

Commands dispatched by Gemini Web Brain:

| Command | Description |
| :------ | :---------- |
| `/boost` | Turbo acceleration report: cache status, telemetry, discovered skills count, and host micro-benchmarks. |
| `/boost clear` | Invalidate all context & skills caches and re-prime them in memory. |
| `/boost benchmark` | Run empirical SLA micro-benchmarks (throughput, p50/p95/p99 latency, RAM). |
| `agentapi get-context` | Deep repository audit: directory tree, files, functions, git telemetry, dependencies, and skills. |
| `agentapi list-skills` (or `/skills`) | Discover and list all available skills (Workspace, Global, and Installed Plugins). |
| `agentapi get-skill "<name>"` | Read full skill specification, operational directives, and runnable scripts. |
| `agentapi run-skill "<name>" [args]` | Execute automated skill script or compile enriched prompt for sub-agent execution. |
| `agentapi list-agents` | List all registered sub-agents, their bound skills, and operational status. |
| `agentapi spawn-agent --role="<role>" [--skill="<skill>"] "<task>"` | Initialize a specialized sub-agent conversation with optional skill binding. |
| `agentapi send-message "<role\|id>" "<task>"` | Dispatch a task to a sub-agent and await completion. |
| `agentapi stop-agent "<role>"` | Stop an active sub-agent. |
| `agentapi stop-all` | Stop all active sub-agents upon milestone completion. |

## HTTP & WebSocket API

| Endpoint | Method | Description |
| :------- | :----- | :---------- |
| `/api/skills` | `GET` | List all discovered skills (`?scope=workspace\|global\|plugin`). |
| `/api/skills/get?name=<name>` | `GET` | Inspect full skill details, frontmatter, and scripts. |
| `/api/skills/run` | `POST` | Execute skill script with `{ "skill": "...", "args": "..." }`. |
| `/api/boost/status` | `GET` | Telemetry: CPU, memory, uptime, cached contexts, active subagents. |
| `/api/boost/clear-cache` | `POST` | Invalidate context cache and re-scan skills. |
| `/api/command` | `POST` | Execute shell or agentapi command. |
| `/api/logs` | `GET` | Query high-fidelity structured logs from super-logger. |

## Troubleshooting & FAQ

- **Bridge Status shows "Disconnected"**: Ensure the local bridge server is running via `npm start`. Verify port 8765 is free.
- **Commands time out or fail to execute**: Confirm Google Antigravity is open and its background language server is running. Run `npm test` to verify host environment integration.
- **Resetting Sub-Agents**: Run `agentapi list-agents` to inspect sub-agents, or `agentapi stop-all` to terminate all active sessions.

## Testing

Run the automated test suite:
```bash
npm test
```

All 9 test suites run sequentially with 100% assertion coverage.

## License

This project is licensed under the [MIT License](LICENSE).
