/**
 * @file extension/content.js
 * @description A2G Browser Bridge: Bi-directional communication between Gemini Web and Antigravity.
 */

(function () {
  'use strict';

  const WS_URL = 'ws://localhost:8765';
  let ws = null;
  let zeroTouch = true;
  let isExec = false;
  let execTimer = null;
  let currentContext = null;
  const pendingQueue = [];

  const SuperLogger = {
    buffer: [],
    maxBuffer: 2000,
    log(event, data = {}) {
      const entry = {
        timestamp: new Date().toISOString(),
        client: 'gemini-web-content',
        event,
        data,
        url: window.location.href
      };
      this.buffer.push(entry);
      if (this.buffer.length > this.maxBuffer) this.buffer.shift();
      try {
        window.__A2G_DEBUG_LOGS__ = this.buffer;
      } catch {}

      if (ws && ws.readyState === WebSocket.OPEN) {
        try {
          ws.send(JSON.stringify({
            type: 'CLIENT_LOG',
            event,
            ...data
          }));
        } catch {}
      }
    }
  };

  const ICONS = {
    geminiStar: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M12 2C12 7.5 7.5 12 2 12C7.5 12 12 16.5 12 22C12 16.5 16.5 12 22 12C16.5 12 12 7.5 12 2Z" fill="url(#gbGrad)"/><defs><linearGradient id="gbGrad" x1="2" y1="2" x2="22" y2="22"><stop stop-color="#38bdf8"/><stop offset="0.5" stop-color="#818cf8"/><stop offset="1" stop-color="#ec4899"/></linearGradient></defs></svg>`,
    grip: `<svg width="8" height="12" viewBox="0 0 8 14" fill="#71717a"><circle cx="2" cy="2" r="1.2"/><circle cx="6" cy="2" r="1.2"/><circle cx="2" cy="7" r="1.2"/><circle cx="6" cy="7" r="1.2"/><circle cx="2" cy="12" r="1.2"/><circle cx="6" cy="12" r="1.2"/></svg>`,
    folder: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/></svg>`,
    chevron: `<svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`,
    bolt: `<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
    plus: `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>`,
    sync: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M21 21v-5h-5"/></svg>`,
    check: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    sparkles: `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/></svg>`,
    rocket: `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>`
  };

  function buildSetupPrompt() {
    const p = currentContext?.activeProject || 'antigravity-with-gemini-web';
    const d = currentContext?.activeDir || 'd:\\Desktop\\GitHub\\antigravity-with-gemini-web';
    const t = currentContext?.activeConversation?.title || 'Default';
    const id = currentContext?.activeConversation?.id || 'active';

    return `[A2G PROTOCOL v8.0 - HARDCORE ALGORITHMIC RIGOR, BENCHMARKING & ZERO-HALLUCINATION QA]

YOU ARE THE BRAIN: Supreme Commander, Chief Algorithmic Architect, Multi-Agent Orchestrator, and Empirical Verification Gatekeeper.
ANTIGRAVITY AI IS THE WORKER & SUB-AGENTS SYSTEM: Autonomous local implementation engineers and independent verification auditors.

- Active Project: ${p} (${d})
- Default Worker Chat: "${t}" (ID: ${id})
- Environment: Host terminal access, PowerShell, Node.js, Python, Git.

FORMATTING RULE: Output clean Markdown only. Strictly FORBIDDEN to output decorative divider banners (such as '====', '----', ASCII frames) or icon clutter. Present reports and prompts with clean standard markdown headings and lists.

MANDATORY 4-PHASE OPERATIONAL WORKFLOW:

PHASE 0: MANDATORY DEEP CONTEXT AUDIT (NEVER ASSUME CODEBASE STRUCTURE)
- Rule: Before writing code or proposing architectural changes, you MUST survey the project workspace.
- Command to initiate audit:
\`\`\`bash
agentapi get-context
\`\`\`
- Await the returned Context Audit Report before designing the architecture.

PHASE 1: 9-ITEM HARDCORE TECHNICAL SPECIFICATION
Author a production-grade specification covering all 9 mandatory sections:
[1] Scope & Objective
[2] System Architecture, Module Breakdown & Data Flow
[3] Algorithmic Design & Asymptotic Complexity Analysis:
    - Big-O Time Complexity (Best, Average, Worst)
    - Big-O Space Complexity (Auxiliary vs Total memory)
    - Data Structure Justification & Invariants
[4] Performance Standards & SLA Benchmarks:
    - Minimum Throughput (Ops/sec)
    - Maximum Latency percentiles: p50, p95, p99
    - Peak RSS RAM budget (MB)
[5] Data Contract & Output Schema (strict field validation & exit codes)
[6] File Manifest & Directory Structure
[7] Runtime Environment & Dependencies
[8] Test Matrix & 3-Tier Chaos Fuzzing
[9] Independent Benchmark Protocol

PHASE 2: DIRECT CODER SUB-AGENT IMPLEMENTATION
Dispatch implementation to the Coder sub-agent:
\`\`\`bash
agentapi send-message "coder" "Task: Implement algorithm according to 9-Item Technical Specification..."
\`\`\`

PHASE 3: MANDATORY ZERO-HALLUCINATION BLACK-BOX EMPIRICAL QA & BENCHMARK AUDIT
- Air-Gap Wall: Strictly forbid passing internal code or implementation logic to Tester.
- Command to dispatch Tester:
\`\`\`bash
agentapi send-message "tester" "TASK: INDEPENDENT BLACK-BOX EMPIRICAL VERIFICATION & BENCHMARK AUDIT

You are an Authentic End-User and Senior Black-box QA Auditor.
CRITICAL CONSTRAINT: You are 100% blind to internal source code and algorithms. You must execute actual commands on the host machine and extract raw physical proof. Do not use decorative lines or ASCII banners.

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
\`\`\`

SUPREME GATEKEEPER RULE:
- Reject any report missing raw logs, missing physical file checks, or failing SLA benchmarks.
- Issue [A2G] STATE: DONE only after verified PASSED sign-off with 100% SLA compliance.

ADMINISTRATION, WORKFLOW & SKILLS COMMANDS:
- List sub-agents: \`agentapi list-agents\`
- Stop sub-agent: \`agentapi stop-agent "tester"\`
- Stop all sub-agents: \`agentapi stop-all\`
- Turbo Boost Diagnostics & Cache: \`/boost\` (or \`/boost status\`, \`/boost clear\`, \`/boost benchmark\`)
- List available skills: \`agentapi list-skills\` (or \`/skills\`)
- Inspect skill specification: \`agentapi get-skill "<skill_name>"\`
- Run skill script or task: \`agentapi run-skill "<skill_name>" [args]\` (or \`/run-skill "<skill_name>" [args]\`)
- Spawn agent with bound skill: \`agentapi spawn-agent --role="coder" --skill="a2g-deep-coder" "<task>"\`

ACTIVATION: Respond with the acknowledgement syntax below and STOP to await the user's prompt:
[A2G]
STATE: READY
Project: ${p}
Gemini thinks. Antigravity works. Authentic End-User verifies with raw empirical proof.`;
  }

  function buildWorkerStandbyPrompt(projectName, projectDir = '') {
    const dirInfo = projectDir ? ` (${projectDir})` : '';
    return `[A2G WORKER INITIALIZATION - ROLES AND COLLABORATION SPECIFICATION]

Hello! You are the ANTIGRAVITY WORKER / SUB-AGENT for project: '${projectName}'${dirInfo}.

CORE OPERATIONAL PRINCIPLES:
1. COMMAND HIERARCHY:
   - Gemini Web is the BRAIN (Supreme Commander, Chief Architect, and Verification Gatekeeper).
   - You are the WORKER / SUB-AGENT: Strictly execute instructions and tasks dispatched via the Bridge.
2. IMPLEMENTATION & CONTEXT AUDIT:
   - When requested for Context Audit: Survey repository tree, inspect files, classes, methods, and algorithms.
   - When dispatched implementation tasks: Write code, manage files, configure dependencies, run terminal tests, and self-debug.
   - Deliver comprehensive reports upon completion for Brain verification.
3. FORMATTING RULE:
   - Output clean Markdown without decorative divider banners (no '====', no '----'), no icons or emoji clutter.
4. STANDBY READY:
   - Awaiting tasks from Gemini Web Brain.

MANDATORY ACKNOWLEDGEMENT:
Respond only:
"A2G Worker ready for project '${projectName}'. Connected to Gemini Web Brain to receive execution tasks."
and STOP to await instructions from Gemini Web.`;
  }

  function injectStyles() {
    if (document.getElementById('gb-style')) return;
    const style = document.createElement('style');
    style.id = 'gb-style';
    style.textContent = `
      #gb-widget {
        position: fixed; top: 10px; right: 140px; z-index: 9999999;
        background: #09090b; border: 1px solid #27272a; border-radius: 9999px;
        padding: 3px 6px 3px 7px; display: inline-flex; align-items: center; gap: 6px;
        box-shadow: 0 4px 16px rgba(0,0,0,0.6); font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        user-select: none; transition: border-color 0.16s ease, box-shadow 0.16s ease; cursor: grab;
      }
      #gb-widget.is-dragging { cursor: grabbing !important; box-shadow: 0 8px 30px rgba(0,0,0,0.85); border-color: #3b82f6; }
      #gb-widget:hover { border-color: #3f3f46; box-shadow: 0 6px 22px rgba(0,0,0,0.75); }
      #gb-widget button { outline: none; border: none; font-family: inherit; cursor: pointer; }
      #gb-widget button:active { transform: scale(0.97); }

      .gb-sep { width: 1px; height: 12px; background: #27272a; margin: 0 1px; }
      .gb-btn-pill {
        background: #18181b; color: #e4e4e7; border: 1px solid #27272a; border-radius: 9999px;
        padding: 3px 9px; cursor: pointer; font-size: 10.5px; font-weight: 500;
        display: flex; align-items: center; gap: 4px; transition: all 0.14s ease;
      }
      .gb-btn-pill:hover { background: #27272a; border-color: #3f3f46; color: #ffffff; }

      #gb-proj-menu {
        position: fixed; z-index: 10000000; background: #09090b; color: #f4f4f5;
        border: 1px solid #27272a; border-radius: 12px; padding: 8px; width: 330px;
        box-shadow: 0 16px 40px rgba(0,0,0,0.9); font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        font-size: 11.5px; max-height: 520px; overflow-y: auto; user-select: none;
      }
      #gb-proj-menu::-webkit-scrollbar { width: 4px; }
      #gb-proj-menu::-webkit-scrollbar-thumb { background: #27272a; border-radius: 9999px; }

      .gb-menu-header { padding: 4px 6px 8px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #27272a; margin-bottom: 6px; }
      .gb-menu-item { padding: 6px 8px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: space-between; gap: 8px; transition: background 0.12s ease; }
      .gb-menu-item:hover { background: #18181b; }
      .gb-active-card { background: #0d0e12; border: 1px solid rgba(59,130,246,0.35); border-radius: 8px; padding: 8px 10px; margin-bottom: 8px; }
      .gb-chat-row { padding: 4px 8px; border-radius: 5px; cursor: pointer; font-size: 11px; display: flex; align-items: center; gap: 7px; transition: all 0.12s ease; }
      .gb-chat-row:hover { background: #18181b; color: #ffffff; }
      .gb-chat-active { background: rgba(59,130,246,0.12); border: 1px solid rgba(59,130,246,0.3); color: #93c5fd; font-weight: 550; }
      .gb-add-btn { background: #18181b; color: #60a5fa; border: 1px solid rgba(59,130,246,0.35); border-radius: 5px; padding: 2px 7px; font-size: 10px; font-weight: 500; cursor: pointer; }
      .gb-add-btn:hover { background: #2563eb; border-color: #2563eb; color: #ffffff; }

      #gb-skills-menu {
        position: fixed; z-index: 10000000; background: #09090b; color: #f4f4f5;
        border: 1px solid #27272a; border-radius: 12px; padding: 10px; width: 380px;
        box-shadow: 0 16px 40px rgba(0,0,0,0.9); font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        font-size: 11.5px; max-height: 520px; user-select: none;
      }
      .gb-skill-card {
        background: #141416; border: 1px solid #27272a; border-radius: 7px;
        padding: 7px 9px; transition: border-color 0.12s ease;
      }
      .gb-skill-card:hover { border-color: #3f3f46; background: #18181b; }
      .gb-skill-badge {
        font-size: 9px; font-weight: 550; padding: 1px 5px; border-radius: 3px; text-transform: uppercase;
      }
      .gb-badge-workspace { background: rgba(59,130,246,0.15); color: #60a5fa; border: 1px solid rgba(59,130,246,0.3); }
      .gb-badge-global { background: rgba(16,185,129,0.15); color: #34d399; border: 1px solid rgba(16,185,129,0.3); }
      .gb-badge-plugin { background: rgba(168,85,247,0.15); color: #c084fc; border: 1px solid rgba(168,85,247,0.3); }
      .gb-badge-script { background: rgba(245,158,11,0.15); color: #fbbf24; border: 1px solid rgba(245,158,11,0.3); }
      .gb-skill-act-btn {
        border-radius: 4px; padding: 2px 7px; font-size: 10px; font-weight: 500; cursor: pointer; transition: all 0.12s ease;
      }
      .gb-btn-run { background: #1e3a5f; color: #93c5fd; border: 1px solid #2563eb; }
      .gb-btn-run:hover { background: #2563eb; color: #ffffff; }
      .gb-btn-prompt { background: #2e1065; color: #d8b4fe; border: 1px solid #7c3aed; }
      .gb-btn-prompt:hover { background: #7c3aed; color: #ffffff; }

      #gb-toast-container {
        position: fixed; bottom: 24px; right: 24px; z-index: 10000001;
        display: flex; flex-direction: column; gap: 8px; pointer-events: none;
      }
      .gb-toast {
        pointer-events: auto; background: #18181b; color: #f4f4f5; border: 1px solid #27272a;
        border-radius: 8px; padding: 8px 14px; font-size: 11.5px;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        box-shadow: 0 8px 24px rgba(0,0,0,0.6); display: flex; align-items: center; gap: 8px;
        animation: gbToastIn 0.2s ease-out; transition: opacity 0.25s ease, transform 0.25s ease;
      }
      .gb-toast-success { border-color: rgba(34, 197, 94, 0.4); color: #86efac; }
      .gb-toast-error { border-color: rgba(239, 68, 68, 0.4); color: #fca5a5; }
      .gb-toast-info { border-color: rgba(59, 130, 246, 0.4); color: #93c5fd; }
      .gb-toast-fadeout { opacity: 0; transform: translateY(6px); }
      @keyframes gbToastIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
    `;
    document.head.appendChild(style);
  }

  let wasConnected = false;
  let originalTitle = document.title;
  let titleInterval = null;

  function showToast(text, type = 'info', duration = 3500) {
    injectStyles();
    let container = document.getElementById('gb-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'gb-toast-container';
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = `gb-toast gb-toast-${type}`;
    toast.textContent = text;
    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('gb-toast-fadeout');
      setTimeout(() => toast.remove(), 260);
    }, duration);
  }

  function flashTabTitle(msg) {
    if (!document.hidden) return;
    if (titleInterval) clearInterval(titleInterval);
    let toggle = false;
    titleInterval = setInterval(() => {
      document.title = toggle ? `[A2G] ${msg}` : originalTitle;
      toggle = !toggle;
    }, 1000);
  }

  window.addEventListener('focus', () => {
    if (titleInterval) {
      clearInterval(titleInterval);
      titleInterval = null;
      document.title = originalTitle;
    }
  });

  function notifyUser(title, message, type = 'info') {
    showToast(`${title}: ${message}`, type);
    flashTabTitle(title);

    if (document.hidden) {
      try {
        if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
          chrome.runtime.sendMessage({ type: 'NOTIFY', title, message }).catch(() => {});
        } else if (window.Notification && Notification.permission === 'granted') {
          new Notification(title, { body: message });
        }
      } catch {}
    }
  }

  function updateUI(statusText, color = '#3b82f6') {
    const dot = document.getElementById('gb-dot');
    const txt = document.getElementById('gb-txt');
    const name = document.getElementById('gb-proj-name');
    const label = document.getElementById('gb-proj-label');

    if (dot) dot.style.background = color;
    if (txt) txt.textContent = (statusText || 'Ready').replace(/^A2G\s*Bridge:\s*/i, '').trim();
    if (name && currentContext) name.textContent = currentContext.activeProject || 'antigravity-with-gemini-web';
    if (label && currentContext) {
      label.title = `Project: ${currentContext.activeProject}\nDirectory: ${currentContext.activeDir}\nChat: ${currentContext.activeConversation?.title || ''}`;
    }
  }

  function toggleProjectMenu() {
    let menu = document.getElementById('gb-proj-menu');
    if (menu) return menu.remove();
    if (!currentContext?.projects) return;

    injectStyles();
    menu = document.createElement('div');
    menu.id = 'gb-proj-menu';

    const widget = document.getElementById('gb-widget');
    if (widget) {
      const rect = widget.getBoundingClientRect();
      const menuWidth = 330;
      let left = Math.min(Math.max(10, rect.left), window.innerWidth - menuWidth - 10);
      let top = rect.bottom + 8;
      if (top + 450 > window.innerHeight && rect.top > 460) {
        top = Math.max(10, rect.top - 460);
      }
      menu.style.left = `${left}px`;
      menu.style.top = `${top}px`;
    }

    const activeP = currentContext.activeProject || 'Project';
    let menuHtml = `
      <div class="gb-menu-header">
        <span style="font-size:9.5px;font-weight:600;letter-spacing:0.08em;color:#71717a;text-transform:uppercase;">Projects & Workspaces</span>
        <span style="font-size:9.5px;font-weight:500;color:#60a5fa;background:rgba(59,130,246,0.1);border:1px solid rgba(59,130,246,0.25);padding:1px 7px;border-radius:4px;">Antigravity</span>
      </div>
      <div id="gb-new-chat-btn" class="gb-menu-item" style="background:#18181b;border:1px solid #27272a;margin-bottom:6px;">
        <div style="display:flex;align-items:center;gap:7px;">
          <span style="color:#3b82f6;">${ICONS.plus}</span>
          <span style="font-weight:500;">Create New Chat</span>
        </div>
        <span style="font-size:9.5px;color:#60a5fa;background:rgba(59,130,246,0.12);padding:1.5px 6px;border-radius:4px;border:1px solid rgba(59,130,246,0.25);max-width:110px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${activeP}</span>
      </div>
      <div id="gb-reset-auto-btn" class="gb-menu-item" style="color:#71717a;font-size:11px;margin-bottom:6px;">
        <div style="display:flex;align-items:center;gap:7px;">
          <span>${ICONS.sync}</span> <span>Auto-follow active Antigravity window</span>
        </div>
      </div>
    `;

    menu.innerHTML = menuHtml;

    menu.querySelector('#gb-new-chat-btn').onclick = () => {
      const pName = currentContext?.activeProject || 'default';
      safeSend({ type: 'NEW_CHAT', project: pName, title: 'Gemini: ' + pName, prompt: buildWorkerStandbyPrompt(pName, currentContext?.activeDir) });
      menu.remove();
    };

    menu.querySelector('#gb-reset-auto-btn').onclick = () => {
      safeSend({ type: 'RESET_AUTO' });
      menu.remove();
    };

    const activeProjectObj = currentContext.projects.find(p => p.name === currentContext.activeProject);
    const otherProjects = currentContext.projects.filter(p => p.name !== currentContext.activeProject);

    if (activeProjectObj) {
      const card = document.createElement('div');
      card.className = 'gb-active-card';

      const topRow = document.createElement('div');
      topRow.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;';
      topRow.innerHTML = `
        <div style="display:flex;align-items:center;gap:8px;flex:1;overflow:hidden;cursor:pointer;">
          <span style="color:#3b82f6;">${ICONS.check}</span>
          <div style="display:flex;flex-direction:column;gap:1px;overflow:hidden;">
            <span style="font-weight:600;font-size:12px;color:#ffffff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${activeProjectObj.name}</span>
            <span style="font-size:9.5px;color:#71717a;font-family:ui-monospace,monospace;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${activeProjectObj.dir}</span>
          </div>
        </div>
        <button class="gb-add-btn" title="Create new chat in ${activeProjectObj.name}">+ Chat</button>
      `;
      topRow.querySelector('.gb-add-btn').onclick = (e) => {
        e.stopPropagation();
        safeSend({ type: 'NEW_CHAT', project: activeProjectObj.name, title: 'Gemini: ' + activeProjectObj.name, prompt: buildWorkerStandbyPrompt(activeProjectObj.name, activeProjectObj.dir) });
        menu.remove();
      };
      card.appendChild(topRow);

      if (activeProjectObj.conversations?.length > 0) {
        const chatsList = document.createElement('div');
        chatsList.style.cssText = 'margin-top:6px;padding-top:6px;border-top:1px solid #1f2028;display:flex;flex-direction:column;gap:2px;';
        chatsList.innerHTML = `<div style="font-size:9px;color:#71717a;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;padding:1px 4px 3px;">Recent Sessions</div>`;

        for (const conv of activeProjectObj.conversations.slice(0, 5)) {
          const isCurrent = conv.id === currentContext.activeConversation?.id;
          const row = document.createElement('div');
          row.className = `gb-chat-row ${isCurrent ? 'gb-chat-active' : ''}`;
          row.innerHTML = `
            <span style="width:5px;height:5px;border-radius:50%;background:${isCurrent ? '#3b82f6' : '#52525b'};flex-shrink:0;"></span>
            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${conv.title}</span>
          `;
          row.onclick = (e) => {
            e.stopPropagation();
            safeSend({ type: 'SWITCH_TARGET', project: activeProjectObj.name, conversationId: conv.id });
            menu.remove();
          };
          chatsList.appendChild(row);
        }
        card.appendChild(chatsList);
      }
      menu.appendChild(card);
    }

    if (otherProjects.length > 0) {
      const header = document.createElement('div');
      header.style.cssText = 'font-size:9.5px;font-weight:600;letter-spacing:0.06em;color:#71717a;text-transform:uppercase;padding:3px 4px 4px;';
      header.textContent = 'Other Workspaces';
      menu.appendChild(header);

      for (const p of otherProjects) {
        const item = document.createElement('div');
        item.className = 'gb-menu-item';
        item.innerHTML = `
          <div style="display:flex;align-items:center;gap:7px;flex:1;overflow:hidden;">
            <span style="color:#71717a;">${ICONS.folder}</span>
            <div style="display:flex;flex-direction:column;gap:1px;overflow:hidden;">
              <span style="font-weight:450;color:#e4e4e7;font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${p.name}</span>
              <span style="font-size:9.5px;color:#52525b;font-family:ui-monospace,monospace;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${p.dir}</span>
            </div>
          </div>
          <button class="gb-add-btn" title="Create new chat in ${p.name}">+ Chat</button>
        `;
        item.querySelector('div').onclick = () => {
          safeSend({ type: 'SWITCH_TARGET', project: p.name });
          menu.remove();
        };
        item.querySelector('.gb-add-btn').onclick = (e) => {
          e.stopPropagation();
          safeSend({ type: 'NEW_CHAT', project: p.name, title: 'Gemini: ' + p.name, prompt: buildWorkerStandbyPrompt(p.name, p.dir) });
          menu.remove();
        };
        menu.appendChild(item);
      }
    }

    document.body.appendChild(menu);

    const closeHandler = (e) => {
      if (!menu.contains(e.target) && !document.getElementById('gb-proj-label')?.contains(e.target)) {
        menu.remove();
        document.removeEventListener('click', closeHandler);
      }
    };
    setTimeout(() => document.addEventListener('click', closeHandler), 60);
  }

  function makeDraggable(el) {
    let isDragging = false, startX = 0, startY = 0, initLeft = 0, initTop = 0;

    try {
      const saved = JSON.parse(localStorage.getItem('a2g_widget_pos') || '{}');
      if (typeof saved.top === 'number' && typeof saved.left === 'number') {
        el.style.left = `${Math.min(Math.max(8, saved.left), window.innerWidth - 320)}px`;
        el.style.top = `${Math.min(Math.max(8, saved.top), window.innerHeight - 45)}px`;
        el.style.right = 'auto';
      }
    } catch {}

    el.addEventListener('mousedown', (e) => {
      if (e.target.closest('button') || e.button !== 0) return;
      isDragging = true;
      startX = e.clientX;
      startY = e.clientY;
      const rect = el.getBoundingClientRect();
      initLeft = rect.left;
      initTop = rect.top;

      el.classList.add('is-dragging');
      el.style.left = `${initLeft}px`;
      el.style.top = `${initTop}px`;
      el.style.right = 'auto';
      document.body.style.userSelect = 'none';

      const onMouseMove = (me) => {
        if (!isDragging) return;
        const newLeft = Math.max(8, Math.min(window.innerWidth - (el.offsetWidth || 340) - 8, initLeft + (me.clientX - startX)));
        const newTop = Math.max(8, Math.min(window.innerHeight - (el.offsetHeight || 34) - 8, initTop + (me.clientY - startY)));
        el.style.left = `${newLeft}px`;
        el.style.top = `${newTop}px`;
        document.getElementById('gb-proj-menu')?.remove();
      };

      const onMouseUp = () => {
        if (!isDragging) return;
        isDragging = false;
        el.classList.remove('is-dragging');
        document.body.style.userSelect = '';
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
        try {
          const rect = el.getBoundingClientRect();
          localStorage.setItem('a2g_widget_pos', JSON.stringify({ left: Math.round(rect.left), top: Math.round(rect.top) }));
        } catch {}
      };

      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
    });
  }

  let cachedSkillsList = [];

  function toggleSkillsMenu() {
    let modal = document.getElementById('gb-skills-menu');
    if (modal) return modal.remove();

    injectStyles();
    modal = document.createElement('div');
    modal.id = 'gb-skills-menu';

    const widget = document.getElementById('gb-widget');
    if (widget) {
      const rect = widget.getBoundingClientRect();
      const menuWidth = 380;
      let left = Math.min(Math.max(10, rect.left - 50), window.innerWidth - menuWidth - 10);
      let top = rect.bottom + 8;
      if (top + 450 > window.innerHeight && rect.top > 460) {
        top = Math.max(10, rect.top - 460);
      }
      modal.style.left = `${left}px`;
      modal.style.top = `${top}px`;
    }

    const renderList = (filter = '') => {
      const q = (filter || '').trim().toLowerCase();
      const filtered = cachedSkillsList.filter(s => !q || s.name.toLowerCase().includes(q) || (s.description && s.description.toLowerCase().includes(q)));
      
      let itemsHtml = '';
      if (filtered.length === 0) {
        itemsHtml = `<div style="padding:16px;text-align:center;color:#71717a;font-size:11px;">${cachedSkillsList.length === 0 ? 'Loading skills from bridge...' : 'No matching skills found.'}</div>`;
      } else {
        itemsHtml = filtered.map(s => `
          <div class="gb-skill-card" data-skill="${s.name}">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;">
              <div style="display:flex;align-items:center;gap:6px;">
                <span style="font-weight:600;color:#f4f4f5;font-size:11.5px;">${s.name}</span>
                <span class="gb-skill-badge gb-badge-${s.scope}">${s.scope}</span>
                ${s.hasScripts ? '<span class="gb-skill-badge gb-badge-script">Executable</span>' : ''}
              </div>
              <div style="display:flex;gap:4px;">
                <button class="gb-skill-act-btn gb-btn-run" data-skill="${s.name}" title="Execute skill on active workspace">Run</button>
                <button class="gb-skill-act-btn gb-btn-prompt" data-skill="${s.name}" title="Inspect skill directives">Prompt</button>
              </div>
            </div>
            <div style="font-size:10.5px;color:#a1a1aa;line-height:1.35;max-height:42px;overflow:hidden;text-overflow:ellipsis;">
              ${s.description || 'No description provided.'}
            </div>
          </div>
        `).join('');
      }

      const container = modal.querySelector('#gb-skills-list-container');
      if (container) {
        container.innerHTML = itemsHtml;
        container.querySelectorAll('.gb-btn-run').forEach(btn => {
          btn.onclick = (e) => {
            e.stopPropagation();
            const sName = btn.dataset.skill;
            modal.remove();
            injectAndSubmit(`agentapi run-skill "${sName}"`);
          };
        });
        container.querySelectorAll('.gb-btn-prompt').forEach(btn => {
          btn.onclick = (e) => {
            e.stopPropagation();
            const sName = btn.dataset.skill;
            modal.remove();
            injectAndSubmit(`agentapi get-skill "${sName}"`);
          };
        });
      }
    };

    window.__gb_render_skills__ = () => {
      const search = modal.querySelector('#gb-skills-search');
      renderList(search ? search.value : '');
    };

    modal.innerHTML = `
      <div class="gb-menu-header">
        <div style="display:flex;align-items:center;gap:6px;">
          <span style="color:#c084fc;">${ICONS.sparkles}</span>
          <span style="font-size:10px;font-weight:600;letter-spacing:0.08em;color:#e4e4e7;text-transform:uppercase;">Antigravity Skills</span>
        </div>
        <span id="gb-skills-count" style="font-size:9.5px;color:#c084fc;background:rgba(192,132,252,0.12);border:1px solid rgba(192,132,252,0.25);padding:1px 6px;border-radius:4px;">${cachedSkillsList.length} Available</span>
      </div>
      <div style="padding:0 0 6px 0;">
        <input id="gb-skills-search" type="text" placeholder="Search skills by name or keyword..." style="width:100%;box-sizing:border-box;background:#18181b;color:#f4f4f5;border:1px solid #27272a;border-radius:6px;padding:5px 8px;font-size:11px;outline:none;" />
      </div>
      <div id="gb-skills-list-container" style="max-height:360px;overflow-y:auto;display:flex;flex-direction:column;gap:5px;"></div>
    `;

    document.body.appendChild(modal);

    const searchInput = modal.querySelector('#gb-skills-search');
    searchInput.focus();
    searchInput.oninput = () => renderList(searchInput.value);

    // Fetch fresh skills if empty
    if (cachedSkillsList.length === 0) {
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: 'LIST_SKILLS' }));
      } else {
        fetch('http://localhost:8765/api/skills')
          .then(r => r.json())
          .then(d => {
            if (d && d.skills) {
              cachedSkillsList = d.skills;
              const countEl = modal.querySelector('#gb-skills-count');
              if (countEl) countEl.textContent = `${cachedSkillsList.length} Available`;
              renderList(searchInput.value);
            }
          }).catch(() => {});
      }
    } else {
      renderList();
    }
  }

  function createUI() {
    if (document.getElementById('gb-widget')) return;
    injectStyles();

    const d = document.createElement('div');
    d.id = 'gb-widget';
    d.innerHTML = `
      <div id="gb-drag-handle" style="display:flex;align-items:center;opacity:0.5;cursor:grab;padding:3px 2px;" title="Drag to reposition">${ICONS.grip}</div>
      <div style="display:flex;align-items:center;gap:6px;padding-right:2px;cursor:grab;" title="Drag to reposition">
        ${ICONS.geminiStar}
        <div id="gb-dot" style="width:6px;height:6px;border-radius:50%;background:#3b82f6;flex-shrink:0;"></div>
        <span style="font-size:11px;font-weight:600;color:#ffffff;line-height:1;">A2G</span>
        <span id="gb-txt" style="font-size:11px;font-weight:400;color:#71717a;line-height:1;">Ready</span>
      </div>
      <div class="gb-sep"></div>
      <button id="gb-proj-label" class="gb-btn-pill">
        <span style="color:#71717a;">${ICONS.folder}</span>
        <span id="gb-proj-name" style="max-width:115px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${currentContext?.activeProject || 'antigravity-with-gemini-web'}</span>
        ${ICONS.chevron}
      </button>
      <button id="gb-skills-btn" class="gb-btn-pill" title="Browse and launch Antigravity Skills">
        <span style="color:#c084fc;">${ICONS.sparkles}</span> <span>Skills</span>
      </button>
      <button id="gb-boost-btn" class="gb-btn-pill" title="Trigger Turbo Boost: Cache Warmup & Micro-Benchmark">
        <span style="color:#f59e0b;">${ICONS.rocket}</span> <span>Boost</span>
      </button>
      <button id="gb-audit-btn" class="gb-btn-pill" title="Survey active project workspace (Phase 0)">
        <span style="color:#10b981;">${ICONS.sync}</span> <span>Audit</span>
      </button>
      <button id="gb-setup-btn" class="gb-btn-pill" title="Inject A2G Protocol initiation prompt">
        <span style="color:#3b82f6;">${ICONS.bolt}</span> <span>Setup</span>
      </button>
      <button id="gb-btn" class="gb-btn-pill" title="Toggle Zero-Touch auto execution"></button>
    `;

    const autoBtn = d.querySelector('#gb-btn');
    const updateAutoBtn = () => {
      if (zeroTouch) {
        autoBtn.style.background = 'rgba(59,130,246,0.1)';
        autoBtn.style.color = '#60a5fa';
        autoBtn.style.borderColor = 'rgba(59,130,246,0.3)';
        autoBtn.innerHTML = `<span style="width:5px;height:5px;border-radius:50%;background:#3b82f6;"></span> <span>Auto</span>`;
      } else {
        autoBtn.style.background = '#18181b';
        autoBtn.style.color = '#71717a';
        autoBtn.style.borderColor = '#27272a';
        autoBtn.innerHTML = `<span style="width:5px;height:5px;border-radius:50%;background:#52525b;"></span> <span>Manual</span>`;
      }
    };
    updateAutoBtn();

    autoBtn.onclick = () => { zeroTouch = !zeroTouch; updateAutoBtn(); };
    d.querySelector('#gb-proj-label').onclick = () => toggleProjectMenu();
    d.querySelector('#gb-skills-btn').onclick = () => toggleSkillsMenu();
    d.querySelector('#gb-boost-btn').onclick = () => injectAndSubmit('/boost');
    d.querySelector('#gb-audit-btn').onclick = () => injectAndSubmit('agentapi get-context');
    d.querySelector('#gb-setup-btn').onclick = () => {
      if (typeof window !== 'undefined' && window.Notification && Notification.permission === 'default') {
        Notification.requestPermission();
      }
      injectAndSubmit(buildSetupPrompt());
    };

    document.body.appendChild(d);
    makeDraggable(d);
  }

  createUI();

  function connect() {
    if (ws && (ws.readyState === WebSocket.CONNECTING || ws.readyState === WebSocket.OPEN)) return;
    updateUI('Connecting...', '#60a5fa');

    try {
      ws = new WebSocket(WS_URL);

      ws.onopen = () => {
        isExec = false;
        clearTimeout(execTimer);
        updateUI('Ready', '#3b82f6');
        SuperLogger.log('WS_CONNECTED', { message: 'Connected to local server on port 8765' });
        if (!wasConnected) {
          wasConnected = true;
          notifyUser('A2G Bridge', 'Connected to local server on port 8765', 'success');
        }
        try {
          ws.send(JSON.stringify({ type: 'IDENTIFY', client: 'gemini-web' }));
          while (pendingQueue.length > 0) ws.send(JSON.stringify(pendingQueue.shift()));
        } catch {}
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          SuperLogger.log('WS_MSG_IN', { type: data.type, reqId: data.reqId });
          if ((data.type === 'INIT_ACK' || data.type === 'CONTEXT_UPDATED') && data.context) {
            currentContext = data.context;
            updateUI('Ready', '#3b82f6');
          } else if (data.type === 'NOTIFICATION') {
            notifyUser(data.title || 'A2G Alert', data.message || '', data.level || 'info');
          } else if (data.type === 'EXEC_RESULT') {
            handleResult(data);
          } else if (data.type === 'ANTIGRAVITY_REPORT') {
            handleAntigravityReport(data.report);
          } else if (data.type === 'INJECT_PROMPT' && data.prompt) {
            injectAndSubmit(data.prompt);
          } else if (data.type === 'SKILLS_LIST' && data.skills) {
            cachedSkillsList = data.skills;
            const countEl = document.getElementById('gb-skills-count');
            if (countEl) countEl.textContent = `${cachedSkillsList.length} Available`;
            if (typeof window.__gb_render_skills__ === 'function') {
              window.__gb_render_skills__();
            }
          } else if (data.type === 'SKILL_RESULT') {
            notifyUser('Skill Completed', `${data.skill || 'Skill'} finished (exit: ${data.exitCode})`, data.exitCode === 0 ? 'success' : 'error');
            handleResult({
              command: `agentapi run-skill "${data.skill}"`,
              exitCode: data.exitCode,
              stdout: data.stdout || '',
              stderr: data.stderr || ''
            });
          }
        } catch {}
      };

      ws.onclose = (event) => {
        isExec = false;
        clearTimeout(execTimer);
        updateUI('Disconnected', '#71717a');
        SuperLogger.log('WS_DISCONNECTED', { code: event?.code, reason: event?.reason });
        if (!wasConnected) {
          wasConnected = false;
          notifyUser('A2G Bridge Alert', 'Lost connection to port 8765. Auto-reconnecting...', 'error');
        }
        setTimeout(connect, 2000);
      };

      ws.onerror = (err) => {
        SuperLogger.log('WS_ERROR', { error: String(err) });
        try { if (ws) ws.close(); } catch {}
      };
    } catch {
      setTimeout(connect, 2000);
    }
  }

  function safeSend(payload) {
    if (ws && ws.readyState === WebSocket.OPEN) {
      try { ws.send(JSON.stringify(payload)); return true; } catch {}
    }
    pendingQueue.push(payload);
    connect();
    return false;
  }

  connect();

  function handleAntigravityReport(reportText) {
    isExec = false;
    clearTimeout(execTimer);
    updateUI('Ready', '#3b82f6');
    SuperLogger.log('ANTIGRAVITY_REPORT_RECEIVED', { length: reportText.length });
    notifyUser('A2G Report Arrived', 'Antigravity sub-agent delivered execution report', 'success');

    const out = `[A2G]\nSTATE: EXECUTED\nANTIGRAVITY VERIFIED REPORT:\n${reportText}\n\nINSTRUCTION: Analyze the execution data above to continue the plan or confirm [A2G] STATE: DONE.`;
    if (zeroTouch) injectAndSubmit(out);
  }

  function handleResult(res) {
    isExec = false;
    clearTimeout(execTimer);
    updateUI('Ready', '#3b82f6');
    SuperLogger.log('EXEC_RESULT_RECEIVED', { command: res.command, exitCode: res.exitCode, outLen: (res.stdout || '').length });

    if (res.exitCode === 0) {
      notifyUser('Task Succeeded', (res.command ? `[${res.command.slice(0, 30)}] ` : '') + 'Exit 0', 'success');
    } else {
      notifyUser('Task Failed', `Exit Code ${res.exitCode}` + (res.stderr ? `: ${res.stderr.slice(0, 60)}` : ''), 'error');
    }

    let out = `[A2G]\nSTATE: EXECUTED\n` + (res.command ? `COMMAND: ${res.command}\n` : '') + `EXIT_CODE: ${res.exitCode}\n`;
    if (res.stdout?.trim()) out += `STDOUT:\n${res.stdout.trim()}\n`;
    if (res.stderr?.trim()) out += `STDERR:\n${res.stderr.trim()}\n`;
    if (!res.stdout?.trim() && !res.stderr?.trim()) out += 'STATUS: COMPLETED (no output)\n';
    out += '\nINSTRUCTION: Analyze the result above to continue the plan or confirm [A2G] STATE: DONE.';

    if (zeroTouch) injectAndSubmit(out);
  }

  function injectAndSubmit(text) {
    SuperLogger.log('PROMPT_INJECT_DISPATCH', { length: text.length, snippet: text.slice(0, 100) });
    setTimeout(() => {
      const ed = document.querySelector('rich-textarea div[contenteditable="true"]') ||
        document.querySelector('div[contenteditable="true"][role="textbox"]') ||
        document.querySelector('div[contenteditable="true"]') ||
        document.querySelector('textarea');

      if (!ed) return;
      ed.focus();
      while (ed.firstChild) ed.removeChild(ed.firstChild);

      for (const line of text.split('\n')) {
        const p = document.createElement('p');
        p.textContent = line.length > 0 ? line : ' ';
        ed.appendChild(p);
      }

      ed.dispatchEvent(new InputEvent('input', { bubbles: true, cancelable: true, inputType: 'insertText' }));
      ed.dispatchEvent(new Event('input', { bubbles: true }));
      ed.dispatchEvent(new Event('change', { bubbles: true }));

      setTimeout(() => {
        const btn = document.querySelector('button[aria-label*="Send"]') ||
          document.querySelector('button[aria-label*="Gửi"]') ||
          document.querySelector('button.send-button') ||
          document.querySelector('.send-button-container button') ||
          document.querySelector('button:has(mat-icon[fonticon="send"])');

        if (btn && !btn.disabled) {
          SuperLogger.log('AUTO_SUBMIT_CLICKED');
          btn.click();
        }
      }, 350);
    }, 250);
  }

  function isShellCommand(str) {
    if (!str || typeof str !== 'string') return false;
    const trimmed = str.trim();
    if (!trimmed) return false;
    if (/^<!DOCTYPE/i.test(trimmed) || /^<html/i.test(trimmed) || /^<[a-z!/][\s\S]*>/i.test(trimmed)) return false;
    if (/^(?:import|from|def|class|function|var|let|const|public|private)\s+/i.test(trimmed)) return false;
    if (trimmed.startsWith('{') || trimmed.startsWith('[') || trimmed.startsWith('/*')) return false;

    if (/^(?:agentapi|switch_project|\/boost|boost|\/skill|\/run-skill|\/skills)\b/i.test(trimmed)) return true;

    const firstLine = trimmed.split(/[\r\n]+/)[0].trim();
    const firstWord = (firstLine.split(/\s+/)[0] || '').toLowerCase().replace(/^[>$#]/, '');
    const shellWords = new Set([
      'agentapi', 'switch_project', 'boost', '/boost', '/skill', '/run-skill', '/skills',
      'node', 'npm', 'npx', 'git', 'python', 'python3', 'py', 'pip', 'powershell', 'cmd',
      'dir', 'ls', 'cat', 'echo', 'mkdir', 'rm', 'del', 'rmdir', 'cp', 'copy', 'move', 'mv',
      'curl', 'wget', 'invoke-webrequest', 'invoke-restmethod', 'get-item', 'get-childitem',
      'start', 'stop-process', 'taskkill', 'tasklist', 'where', 'which', 'cd', 'type',
      'grep', 'findstr', 'touch', 'clear', 'cls', 'test-path', 'new-item', 'remove-item'
    ]);

    if (shellWords.has(firstWord) || firstWord.endsWith('.bat') || firstWord.endsWith('.ps1') || firstWord.endsWith('.sh') || firstWord.endsWith('.cmd')) {
      return true;
    }
    return false;
  }

  function cleanCommand(text) {
    if (!text) return null;
    return text.trim()
      .replace(/^(?:bash|powershell|sh|shell|cmd)\r?\n/i, '')
      .replace(/^[>$#]\s*/, '')
      .trim();
  }

  setInterval(() => {
    const isGenerating = document.querySelector('button[aria-label*="Stop"]') ||
      document.querySelector('button[aria-label*="Dừng"]') ||
      document.querySelector('mat-icon[fonticon="stop"]') ||
      document.querySelector('button[data-test-id="stop-button"]');

    if (isGenerating || isExec) return;

    const msgs = document.querySelectorAll('model-response message-content, .model-response message-content, .model-response-text, [data-is-model="true"] message-content, message-content');
    if (!msgs.length) return;

    const last = msgs[msgs.length - 1];
    if (last.closest('user-query, .user-query, [data-is-user="true"]') || last.dataset.bridgeExecuted === 'true') return;

    const txt = last.innerText || '';
    let cmd = null;

    const preCodes = last.querySelectorAll('pre code, .code-container pre, pre, code-block pre');
    for (const block of preCodes) {
      const raw = block.innerText.trim();
      if (raw && (
        raw.includes('agentapi') ||
        raw.includes('switch_project') ||
        raw.includes('/boost') ||
        raw.includes('boost') ||
        raw.includes('/skill') ||
        raw.includes('/run-skill') ||
        raw.includes('/skills')
      )) {
        cmd = cleanCommand(raw);
        if (cmd) break;
      }
    }

    if (!cmd) {
      for (const block of preCodes) {
        const raw = block.innerText.trim();
        const cleaned = cleanCommand(raw);
        if (cleaned && isShellCommand(cleaned)) {
          cmd = cleaned;
          break;
        }
      }
    }

    if (!cmd) {
      const m = txt.match(/```(?:bash|powershell|sh|cmd|shell)?\s*\n([\s\S]*?)```/i);
      if (m && m[1]) {
        const candidate = cleanCommand(m[1]);
        if (candidate && isShellCommand(candidate)) cmd = candidate;
      }
    }

    if (!cmd) {
      const match = txt.match(/(?:^|\n)\s*((?:agentapi\s+[^\n\r]+|switch_project\s+[^\n\r]+|\/boost\b[^\n\r]*|\/run-skill\s+[^\n\r]+|\/skill\s+[^\n\r]+|\/skills\b))/i);
      if (match && match[1]) cmd = match[1].trim();
    }

    if (cmd) {
      last.dataset.bridgeExecuted = 'true';
      isExec = true;
      updateUI('Executing...', '#2563eb');
      clearTimeout(execTimer);
      execTimer = setTimeout(() => { isExec = false; updateUI('Ready', '#3b82f6'); }, 960000);
      showToast(`Executing: ${cmd.length > 45 ? cmd.slice(0, 45) + '...' : cmd}`, 'info', 2500);

      safeSend({ type: 'EXEC_COMMAND', command: cmd, reqId: Date.now() });
      safeSend({ type: 'CLIENT_LOG', message: `Command detected & dispatched: "${cmd.length > 80 ? cmd.slice(0, 80) + '...' : cmd}"` });
    } else {
      last.dataset.bridgeExecuted = 'true';
      const snippet = txt.trim().slice(0, 70).replace(/\r?\n/g, ' ');
      safeSend({ type: 'CLIENT_LOG', message: `Scanned response: No executable command found ("${snippet}...")` });
      updateUI('Idle', '#71717a');
      setTimeout(() => { if (!isExec) updateUI('Ready', '#3b82f6'); }, 3500);
    }
  }, 1000);
})();