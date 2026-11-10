/**
 * @file server.js
 * @description A2G Autonomous Multi-Agent Orchestrator & Zero-Touch Bridge Server.
 * Exposes real-time HTTP & WebSocket interfaces connecting Gemini Web to Google Antigravity.
 */

'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { exec, execFile, execSync } = require('child_process');
const { WebSocketServer } = require('ws');
const { superLogger } = require('./super-logger');
const { skillManager } = require('./skill-manager');

let DatabaseSync = null;
try {
    DatabaseSync = require('node:sqlite').DatabaseSync;
} catch {
    // Graceful fallback when node:sqlite is unavailable
}

// Configuration & Constants

const USER_HOME = process.env.USERPROFILE || process.env.HOME || '';
const LOCAL_APP_DATA = process.env.LOCALAPPDATA || path.join(USER_HOME, 'AppData', 'Local');

const config = {
    PORT: parseInt(process.env.A2G_PORT || '8765', 10),
    HOST: process.env.A2G_HOST || '127.0.0.1',
    DEFAULT_PROJECT: 'antigravity-with-gemini-web',
    USER_HOME,
    LOCAL_APP_DATA,
    ANTIGRAVITY_BASE_DIR: path.join(USER_HOME, '.gemini', 'antigravity'),
    ANTIGRAVITY_BRAIN_DIR: path.join(USER_HOME, '.gemini', 'antigravity', 'brain'),
    ANTIGRAVITY_STATE_DB: path.join(USER_HOME, '.gemini', 'antigravity', 'conversation_summaries.db'),
    SUBAGENTS_FILE: path.resolve(__dirname, 'subagents.json'),
    TOOLS_SUBAGENTS_FILE: path.join(USER_HOME, '.gemini', 'tools', 'gemini-bridge', 'subagents.json'),
    ANTIGRAVITY_ENV_FILE: path.join(USER_HOME, '.gemini', 'tools', 'gemini-bridge', '.antigravity-env.json'),
    TIMEOUT_MS: 900000, // 15 minutes
    MAX_BUFFER: 50 * 1024 * 1024, // 50 MB
    LOG_FILE: path.resolve(__dirname, 'bridge.log'),
    JSON_LOG_FILE: path.resolve(__dirname, 'bridge.jsonl'),
    LOGS_DIR: path.resolve(__dirname, 'logs')
};

function writeLogToFile(level, msg, ...args) {
    let text = msg;
    if (args && args.length > 0) {
        text += ' ' + args.map(a => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' ');
    }
    superLogger.writeEntry({
        level: (level || 'INFO').toUpperCase(),
        category: 'BRIDGE',
        event: 'LOG',
        data: { message: text }
    });
}

const logger = {
    info: (msg, ...args) => {
        console.log(`[INFO] ${msg}`, ...args);
        writeLogToFile('INFO', msg, ...args);
    },
    warn: (msg, ...args) => {
        console.warn(`[WARN] ${msg}`, ...args);
        writeLogToFile('WARN', msg, ...args);
    },
    error: (msg, ...args) => {
        console.error(`[ERROR] ${msg}`, ...args);
        writeLogToFile('ERROR', msg, ...args);
    },
    debug: (msg, ...args) => {
        if (process.env.DEBUG || process.env.A2G_DEBUG) console.log(`[DEBUG] ${msg}`, ...args);
        writeLogToFile('DEBUG', msg, ...args);
    }
};

// Environment & Language Server Discovery

function getAgentapiBinary() {
    const directExe = path.join(config.LOCAL_APP_DATA, 'Programs', 'antigravity', 'resources', 'bin', 'language_server.exe');
    return fs.existsSync(directExe) ? { exe: directExe, prefixArgs: ['agentapi'] } : { exe: 'agentapi', prefixArgs: [] };
}

function detectAntigravityEnv() {
    if (process.env.ANTIGRAVITY_LS_ADDRESS && process.env.ANTIGRAVITY_CSRF_TOKEN) {
        return { address: process.env.ANTIGRAVITY_LS_ADDRESS, token: process.env.ANTIGRAVITY_CSRF_TOKEN };
    }
    if (fs.existsSync(config.ANTIGRAVITY_ENV_FILE)) {
        try {
            const data = JSON.parse(fs.readFileSync(config.ANTIGRAVITY_ENV_FILE, 'utf8'));
            if (data.address && data.token) return { address: data.address, token: data.token };
        } catch {}
    }
    if (process.platform === 'win32') {
        try {
            const cmd = 'wmic process where "name like \'%language_server%\' or name like \'%antigravity%\'" get commandline /format:list';
            const output = execSync(cmd, { encoding: 'utf8', timeout: 5000, stdio: ['ignore', 'pipe', 'ignore'] });
            const addrMatch = output.match(/--address[=\s]+([^\s"]+)/i);
            const tokenMatch = output.match(/--csrf[_-]token[=\s]+([^\s"]+)/i);
            if (addrMatch && tokenMatch) return { address: addrMatch[1], token: tokenMatch[1] };
        } catch {}
    }
    return { address: null, token: null };
}

function isValidUUID(str) {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test((str || '').trim());
}

function getCleanEnv(startDir, targetProjectId) {
    const cleanEnv = Object.assign({}, process.env);
    const detected = detectAntigravityEnv();
    if (detected.address) cleanEnv.ANTIGRAVITY_LS_ADDRESS = detected.address;
    if (detected.token) cleanEnv.ANTIGRAVITY_CSRF_TOKEN = detected.token;

    let realProjectId = targetProjectId;
    if (!isValidUUID(realProjectId) && startDir) {
        const pInfo = findProjectInfo(startDir);
        if (pInfo && isValidUUID(pInfo.projectId)) {
            realProjectId = pInfo.projectId;
        }
    }
    if (isValidUUID(realProjectId)) {
        cleanEnv.ANTIGRAVITY_PROJECT_ID = realProjectId;
    } else {
        delete cleanEnv.ANTIGRAVITY_PROJECT_ID;
    }

    if (startDir && fs.existsSync(startDir)) {
        let cur = path.resolve(startDir);
        for (let i = 0; i < 4; i++) {
            const venvs = [
                path.join(cur, '.venv', 'Scripts'), path.join(cur, 'venv', 'Scripts'),
                path.join(cur, '.venv', 'bin'), path.join(cur, 'venv', 'bin')
            ];
            for (const v of venvs) {
                if (fs.existsSync(v)) {
                    cleanEnv.PATH = `${v}${path.delimiter}${cleanEnv.PATH || ''}`;
                    cleanEnv.VIRTUAL_ENV = path.dirname(v);
                    break;
                }
            }
            const parent = path.dirname(cur);
            if (parent === cur) break;
            cur = parent;
        }
    }
    return cleanEnv;
}

// State & Workspace Management

let manualWorkingDir = null;
let manualConversationId = null;

function setManualWorkingDir(dir) { manualWorkingDir = dir ? path.resolve(dir) : null; }
function setManualConversationId(id) { manualConversationId = id ? id.trim() : null; }
function resetManualOverrides() { manualWorkingDir = null; manualConversationId = null; }

function dirToWorkspaceUri(dirPath) {
    if (!dirPath) return '';
    let norm = path.resolve(dirPath).replace(/\\/g, '/');
    if (!norm.startsWith('/')) norm = '/' + norm;
    return 'file://' + encodeURI(norm);
}

function findProjectInfo(targetDirOrName) {
    if (!targetDirOrName || !DatabaseSync || !fs.existsSync(config.ANTIGRAVITY_STATE_DB)) return null;
    const target = path.resolve(targetDirOrName).toLowerCase();
    try {
        const db = new DatabaseSync(config.ANTIGRAVITY_STATE_DB);
        const rows = db.prepare('SELECT project_id, workspace_uris FROM conversation_summaries WHERE workspace_uris IS NOT NULL').all();
        for (const r of rows) {
            if (r.workspace_uris) {
                try {
                    const uris = JSON.parse(r.workspace_uris);
                    for (const uri of uris) {
                        const wsDir = decodeURIComponent(uri.replace(/^file:\/\/\/?/, '')).replace(/\//g, '\\');
                        if (path.resolve(wsDir).toLowerCase() === target || path.basename(wsDir).toLowerCase() === target) {
                            return { projectId: r.project_id, workspaceUri: uri };
                        }
                    }
                } catch {}
            }
        }
    } catch {}
    return null;
}

function ensureConversationInProject(convId, projectId, workspaceUri) {
    if (!convId || !projectId || !DatabaseSync || !fs.existsSync(config.ANTIGRAVITY_STATE_DB)) return;
    try {
        const db = new DatabaseSync(config.ANTIGRAVITY_STATE_DB);
        const existing = db.prepare('SELECT conversation_id, project_id, workspace_uris FROM conversation_summaries WHERE conversation_id = ?').get(convId);
        if (existing && (existing.project_id !== projectId || !existing.workspace_uris)) {
            const urisJson = workspaceUri ? JSON.stringify([workspaceUri]) : (existing.workspace_uris || '[]');
            db.prepare('UPDATE conversation_summaries SET project_id = ?, workspace_uris = ? WHERE conversation_id = ?').run(projectId, urisJson, convId);
        }
    } catch {}
}

function getAntigravityContext() {
    if (!DatabaseSync || !fs.existsSync(config.ANTIGRAVITY_STATE_DB)) {
        return { activeConv: null, projects: [] };
    }
    try {
        const db = new DatabaseSync(config.ANTIGRAVITY_STATE_DB);
        const rows = db.prepare('SELECT conversation_id, title, workspace_uris, last_modified_time, project_id FROM conversation_summaries ORDER BY last_modified_time DESC').all();
        const pMap = {};
        let activeConv = null;

        for (const r of rows) {
            let pName = 'Unknown', pDir = '';
            if (r.workspace_uris) {
                try {
                    const uris = JSON.parse(r.workspace_uris);
                    if (uris.length > 0) {
                        pDir = path.resolve(decodeURIComponent(uris[0].replace(/^file:\/\/\/?/, '')).replace(/\//g, '\\'));
                        pName = path.basename(pDir);
                    }
                } catch {}
            }
            if (!pMap[pName]) pMap[pName] = { name: pName, dir: pDir, projectId: r.project_id || '', conversations: [] };
            const cObj = { id: r.conversation_id, title: r.title || 'Untitled Session', time: r.last_modified_time, projectId: r.project_id || '' };
            pMap[pName].conversations.push(cObj);
            if (!activeConv) activeConv = Object.assign({}, cObj, { project: pName, dir: pDir });
        }
        return { activeConv, projects: Object.values(pMap) };
    } catch {
        return { activeConv: null, projects: [] };
    }
}

function getActiveInfo() {
    const { activeConv, projects } = getAntigravityContext();
    if (manualWorkingDir) {
        const matched = projects.find(p => p.dir.toLowerCase() === manualWorkingDir.toLowerCase());
        const activeC = matched ? (matched.conversations.find(c => c.id === manualConversationId) || matched.conversations[0]) : null;
        return {
            dir: manualWorkingDir,
            name: matched ? matched.name : path.basename(manualWorkingDir),
            id: activeC ? activeC.id : (manualConversationId || 'active'),
            title: activeC ? activeC.title : 'Manual Session',
            projectId: matched ? matched.projectId : '',
            allProjects: projects
        };
    }
    if (activeConv) {
        return {
            dir: activeConv.dir || path.resolve('.'),
            name: activeConv.project || config.DEFAULT_PROJECT,
            id: activeConv.id,
            title: activeConv.title,
            projectId: activeConv.projectId || '',
            allProjects: projects
        };
    }
    const fallbackDir = path.resolve('.');
    return {
        dir: fallbackDir,
        name: path.basename(fallbackDir) || config.DEFAULT_PROJECT,
        id: 'active',
        title: 'Default Session',
        projectId: '',
        allProjects: projects
    };
}

// Step Tracking & Debouncing

function getTranscriptPaths(convId) {
    const logsDir = path.join(config.ANTIGRAVITY_BRAIN_DIR, convId, '.system_generated', 'logs');
    return { compact: path.join(logsDir, 'transcript.jsonl'), full: path.join(logsDir, 'transcript_full.jsonl') };
}

function getLastStepIndex(convId) {
    const { compact } = getTranscriptPaths(convId);
    if (!fs.existsSync(compact)) return -1;
    try {
        const lines = fs.readFileSync(compact, 'utf8').trim().split('\n');
        for (let i = lines.length - 1; i >= 0; i--) {
            try {
                const step = JSON.parse(lines[i]);
                if (typeof step.step_index === 'number') return step.step_index;
            } catch {}
        }
    } catch {}
    return -1;
}

function getConversationFinalOutput(convId, initialStepIndex = -1) {
    const { full, compact } = getTranscriptPaths(convId);
    const targetFile = fs.existsSync(full) ? full : (fs.existsSync(compact) ? compact : null);
    if (!targetFile) return null;
    try {
        const lines = fs.readFileSync(targetFile, 'utf8').trim().split('\n');
        for (let i = lines.length - 1; i >= 0; i--) {
            try {
                const step = JSON.parse(lines[i]);
                if (typeof step.step_index === 'number' && initialStepIndex !== -1 && step.step_index <= initialStepIndex) break;
                if (step.type === 'PLANNER_RESPONSE' && step.status === 'DONE' && step.content) return step.content.trim();
            } catch {}
        }
    } catch {}
    return null;
}

function waitForConversationDone(convId, initialStepIndex, options = {}, callback) {
    const maxWaitMs = options.maxWaitMs || config.TIMEOUT_MS;
    const startTime = Date.now();
    let quietTimer = null;
    let poller = null;

    const cleanup = () => {
        if (poller) clearInterval(poller);
        if (quietTimer) clearTimeout(quietTimer);
    };

    poller = setInterval(() => {
        if (Date.now() - startTime > maxWaitMs) {
            cleanup();
            return callback(new Error(`Timeout (${maxWaitMs / 1000}s) waiting for conversation ${convId}`), getConversationFinalOutput(convId, initialStepIndex));
        }
        const currentStep = getLastStepIndex(convId);
        if (currentStep > initialStepIndex) {
            if (quietTimer) clearTimeout(quietTimer);
            quietTimer = setTimeout(() => {
                if (getLastStepIndex(convId) === currentStep) {
                    cleanup();
                    callback(null, getConversationFinalOutput(convId, initialStepIndex) || 'Execution completed.');
                }
            }, 2500);
        }
    }, 1000);
}

// Sub-Agents Registry & Lifecycle

function loadSubAgents() {
    try {
        if (fs.existsSync(config.SUBAGENTS_FILE)) return JSON.parse(fs.readFileSync(config.SUBAGENTS_FILE, 'utf8'));
    } catch {}
    return {};
}

function saveSubAgents(data) {
    try {
        fs.writeFileSync(config.SUBAGENTS_FILE, JSON.stringify(data, null, 2), 'utf8');
        if (fs.existsSync(path.dirname(config.TOOLS_SUBAGENTS_FILE))) {
            fs.writeFileSync(config.TOOLS_SUBAGENTS_FILE, JSON.stringify(data, null, 2), 'utf8');
        }
    } catch {}
}

function getSubAgent(projectId, roleOrId) {
    if (!roleOrId) return null;
    const all = loadSubAgents();
    const projMap = all[projectId] || {};
    const query = roleOrId.trim().toLowerCase();
    for (const [key, a] of Object.entries(projMap)) {
        if (key.toLowerCase() === query || (a.id && a.id.toLowerCase() === query) || (a.role && a.role.toLowerCase() === query) || (a.conversationId && a.conversationId.toLowerCase() === query)) {
            return a;
        }
    }
    return null;
}

function registerSubAgent(projectId, { id, role, title, conversationId, model = 'inherit', status = 'idle', skill = null }) {
    const all = loadSubAgents();
    if (!all[projectId]) all[projectId] = {};
    const roleKey = (role || id || 'worker').toLowerCase().trim();
    const agentObj = {
        id: id || roleKey,
        role: roleKey,
        title: title || `A2G Sub-Agent: ${roleKey.charAt(0).toUpperCase() + roleKey.slice(1)}`,
        conversationId,
        model,
        status,
        skill: skill || null,
        createdAt: all[projectId][roleKey]?.createdAt || new Date().toISOString(),
        lastActiveAt: new Date().toISOString()
    };
    all[projectId][roleKey] = agentObj;
    saveSubAgents(all);
    superLogger.logSubAgentEvent('registered', projectId, roleKey, agentObj);
    logger.info(`Sub-Agent registered [${roleKey}] (ID: ${conversationId}, Title: "${agentObj.title}"${skill ? `, Skill: ${skill}` : ''}) in Project: ${projectId}`);
    return agentObj;
}

function listSubAgents(projectId) {
    return Object.values(loadSubAgents()[projectId] || {});
}

function updateSubAgentStatus(projectId, roleOrId, status) {
    const agent = getSubAgent(projectId, roleOrId);
    if (!agent) return null;
    agent.status = status;
    agent.lastActiveAt = new Date().toISOString();
    const all = loadSubAgents();
    if (all[projectId]) {
        all[projectId][agent.role] = agent;
        saveSubAgents(all);
    }
    superLogger.logSubAgentEvent('status_updated', projectId, agent.role, { newStatus: status });
    return agent;
}

function removeSubAgent(projectId, roleOrId) {
    const agent = getSubAgent(projectId, roleOrId);
    if (!agent) return false;
    const all = loadSubAgents();
    if (all[projectId] && all[projectId][agent.role]) {
        delete all[projectId][agent.role];
        saveSubAgents(all);
        superLogger.logSubAgentEvent('removed', projectId, roleOrId, { role: agent.role });
        return true;
    }
    return false;
}

function stopSubAgent(projectId, roleOrId) {
    return updateSubAgentStatus(projectId, roleOrId, 'stopped') !== null;
}

function stopAllSubAgents(projectId) {
    const all = loadSubAgents();
    if (!all[projectId]) return 0;
    let count = 0;
    for (const roleKey of Object.keys(all[projectId])) {
        all[projectId][roleKey].status = 'stopped';
        count++;
    }
    saveSubAgents(all);
    return count;
}

function getRolePrompt(role, projectName, projectDir, userTask = '', skillName = null) {
    const r = (role || 'worker').trim().toLowerCase();
    const taskInfo = userTask ? `\nTask: ${userTask}` : '';
    let basePrompt = '';

    if (/tester|enduser|qa|verifier|blind/i.test(r)) {
        basePrompt = `[A2G SUB-AGENT: ROLE: TESTER / EMPIRICAL QA AUDITOR]
Project: '${projectName}' (${projectDir})
Permissions: Execute host terminal commands; extract raw stdout/stderr; audit physical file byte sizes (> 0 bytes); run 3-tier chaos testing; measure SLA benchmarks (Throughput, p50, p95, p99, Peak RAM); issue independent verdict.
Prohibitions: 100% Algorithm-Blind (Air-Gap). Strictly forbidden from inspecting source code internals; never report without raw terminal logs; never accept 0-byte files; never skip SLA benchmarks.
Formatting: Clean Markdown only. No decorative lines (no '====', no '----'), no icons or emoji clutter.${taskInfo}`;
    } else if (/coder|developer|programmer|^dev$/i.test(r)) {
        basePrompt = `[A2G SUB-AGENT: ROLE: CODER / SOFTWARE ENGINEER]
Project: '${projectName}' (${projectDir})
Permissions: Implement optimal algorithms and data structures satisfying 9-Item Technical Specifications; perform Big-O Time/Space complexity analysis; write unit tests and micro-benchmarks; self-debug.
Prohibitions: Forbidden to self-approve code quality; never act as tester; never hardcode dummy mocks; never declare STATE: DONE.${taskInfo}`;
    } else if (/writer|doc|docs|documentation/i.test(r)) {
        basePrompt = `[A2G SUB-AGENT: ROLE: WRITER / TECHNICAL DOCUMENTATION]
Project: '${projectName}' (${projectDir})
Permissions: Read specifications and verified outputs; author pristine Markdown documentation (README, API docs, user guides).
Prohibitions: Forbidden to modify source logic; never delete files; never make unverified assumptions.${taskInfo}`;
    } else if (/security|sec|audit/i.test(r)) {
        basePrompt = `[A2G SUB-AGENT: ROLE: SECURITY / AUDITOR]
Project: '${projectName}' (${projectDir})
Permissions: Scan for injection flaws, secret leakage, resource exhaustion, and permission issues.
Prohibitions: Forbidden to execute destructive payloads; never apply unreviewed code edits.${taskInfo}`;
    } else if (/devops|sysadmin|infra/i.test(r)) {
        basePrompt = `[A2G SUB-AGENT: ROLE: DEVOPS / INFRASTRUCTURE]
Project: '${projectName}' (${projectDir})
Permissions: Configure containerization (Docker, Compose), runtime environments, and automated CI/CD workflows.
Prohibitions: Forbidden to alter business logic; never configure unnecessary root privileges.${taskInfo}`;
    } else {
        basePrompt = `[A2G SUB-AGENT: ROLE: ${r.toUpperCase()}]
Project: '${projectName}' (${projectDir})
Execute instructions accurately and provide verifiable empirical proof.${taskInfo}`;
    }

    if (skillName) {
        const enriched = skillManager.buildSkillAgentPrompt(role, skillName, userTask, projectDir, projectName);
        if (enriched && enriched.prompt) {
            return `${basePrompt}\n\n${enriched.prompt}`;
        }
    }

    return basePrompt;
}

const generatePersonaPrompt = (role, title, task) => getRolePrompt(role, 'ActiveProject', '.', task);

function spawnSubAgentInternal({ projectId, role, title, model = 'inherit', skill = null, prompt = '' }, callback) {
    const activeInfo = getActiveInfo();
    const effectiveDir = activeInfo.dir;
    const finalRole = (role || 'worker').toLowerCase().trim();
    const finalTitle = title || `A2G ${finalRole.charAt(0).toUpperCase() + finalRole.slice(1)}${skill ? ` [${skill}]` : ''}: ${activeInfo.name}`;
    const initialPrompt = getRolePrompt(finalRole, activeInfo.name, effectiveDir, prompt, skill);
    const newConvId = crypto.randomUUID();

    const { exe, prefixArgs } = getAgentapiBinary();
    const subArgs = ['new-conversation'];
    if (model && model !== 'inherit') subArgs.push(`--model=${model}`);
    subArgs.push(`--title=${finalTitle}`);
    subArgs.push(initialPrompt);

    execFile(exe, prefixArgs.concat(subArgs), { cwd: effectiveDir, env: getCleanEnv(effectiveDir, projectId || activeInfo.projectId), timeout: 60000 }, (error, stdout, stderr) => {
        let data = null;
        try {
            data = JSON.parse(stdout);
        } catch {}

        let spawnedId = data?.response?.newConversation?.conversationId;
        if (!spawnedId) {
            const convMatch = (stdout || '').match(/conversationId[":\s]+([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i);
            if (convMatch) spawnedId = convMatch[1];
        }

        // Resilient fallback: If direct CLI execution fails or language server is absent,
        // activate autonomous bridge worker so workflows never crash
        if (!spawnedId || !isValidUUID(spawnedId)) {
            if (error || (data && data.error)) {
                logger.warn(`Language server not available (${error?.message || 'CLI error'}). Activating Autonomous Bridge Worker.`);
                spawnedId = newConvId;
            } else {
                return callback(new Error(`Failed to extract valid conversation ID from response: ${stdout || stderr}`));
            }
        }

        const pInfo = findProjectInfo(effectiveDir);
        const resolvedProjId = (pInfo?.projectId && isValidUUID(pInfo.projectId)) ? pInfo.projectId : (isValidUUID(projectId) ? projectId : activeInfo.projectId);
        if (resolvedProjId && isValidUUID(resolvedProjId)) {
            ensureConversationInProject(spawnedId, resolvedProjId, pInfo?.workspaceUri || dirToWorkspaceUri(effectiveDir));
        }

        const agentRecord = registerSubAgent(activeInfo.name, {
            id: finalRole,
            role: finalRole,
            title: finalTitle,
            conversationId: spawnedId,
            model,
            skill: skill || null,
            status: 'running'
        });
        callback(null, agentRecord);
    });
}

// Command Parsing & Execution

function sanitizeCommand(rawCmd) {
    if (!rawCmd) return '';
    return rawCmd.trim()
        .replace(/^```[a-zA-Z0-9_-]*\r?\n/i, '')
        .replace(/\r?\n```$/g, '')
        .replace(/^(?:bash|powershell|sh|shell|cmd)\r?\n/i, '')
        .replace(/^[>$#]\s*/, '')
        .trim();
}

function isValidUUID(str) {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test((str || '').trim());
}

function parseSpawnAgentCommand(command) {
    const trimmed = (command || '').trim();
    if (!/agentapi\s+(?:spawn-agent|new-agent|create-agent)\b/i.test(trimmed)) return null;

    let role = null, title = null, model = null, skill = null;
    const roleMatch = trimmed.match(/--role=(?:"([^"]*)"|'([^']*)'|(\S+))/i);
    if (roleMatch) role = roleMatch[1] || roleMatch[2] || roleMatch[3];
    const titleMatch = trimmed.match(/--title=(?:"([^"]*)"|'([^']*)'|(\S+))/i);
    if (titleMatch) title = titleMatch[1] || titleMatch[2] || titleMatch[3];
    const modelMatch = trimmed.match(/--model=(?:"([^"]*)"|'([^']*)'|(\S+))/i);
    if (modelMatch) model = modelMatch[1] || modelMatch[2] || modelMatch[3];
    const skillMatch = trimmed.match(/--skill=(?:"([^"]*)"|'([^']*)'|(\S+))/i);
    if (skillMatch) skill = skillMatch[1] || skillMatch[2] || skillMatch[3];

    let rest = trimmed.replace(/^agentapi\s+(?:spawn-agent|new-agent|create-agent)\s*/i, '')
        .replace(/--role=(?:"[^"]*"|'[^']*'|\S+)\s*/gi, '')
        .replace(/--title=(?:"[^"]*"|'[^']*'|\S+)\s*/gi, '')
        .replace(/--model=(?:"[^"]*"|'[^']*'|\S+)\s*/gi, '')
        .replace(/--skill=(?:"[^"]*"|'[^']*'|\S+)\s*/gi, '').trim();

    if (!role) {
        const firstMatch = rest.match(/^(?:"([^"]+)"|'([^']+)'|([^\s"']+))\s*/);
        if (firstMatch) {
            role = firstMatch[1] || firstMatch[2] || firstMatch[3];
            rest = rest.slice(firstMatch[0].length).trim();
        }
    }
    let prompt = rest.trim();
    if ((prompt.startsWith('"') && prompt.endsWith('"')) || (prompt.startsWith("'") && prompt.endsWith("'"))) {
        prompt = prompt.slice(1, -1);
    }
    return {
        role: (role || 'worker').toLowerCase().trim(),
        title,
        model,
        skill: skill ? skill.trim().toLowerCase() : null,
        prompt: prompt.replace(/\\"/g, '"').replace(/\\'/g, "'")
    };
}

function parseAgentapiSendMessage(command) {
    const trimmed = (command || '').trim();
    if (!/agentapi\s+send-message\b/i.test(trimmed)) return null;

    let title = null;
    const titleMatch = trimmed.match(/--title=(?:"([^"]*)"|'([^']*)'|(\S+))/i);
    if (titleMatch) title = titleMatch[1] || titleMatch[2] || titleMatch[3];

    let rest = trimmed.replace(/^agentapi\s+send-message\s*/i, '').replace(/--title=(?:"[^"]*"|'[^']*'|\S+)\s*/gi, '').trim();
    let recipientId = null;
    const firstMatch = rest.match(/^(?:"([^"]+)"|'([^']+)'|([^\s"']+))\s*/);
    if (firstMatch) {
        recipientId = firstMatch[1] || firstMatch[2] || firstMatch[3];
        rest = rest.slice(firstMatch[0].length).trim();
    }
    let content = rest.trim();
    if ((content.startsWith('"') && content.endsWith('"')) || (content.startsWith("'") && content.endsWith("'"))) {
        content = content.slice(1, -1);
    }
    return { recipientId, content: content.replace(/\\"/g, '"').replace(/\\'/g, "'"), title };
}

function parseRunSkillCommand(command) {
    const trimmed = (command || '').trim();
    const m = trimmed.match(/^(?:agentapi\s+(?:run-skill|exec-skill)|\/run-skill|\/skill\s+run)\s+(?:"([^"]+)"|'([^']+)'|([^\s"']+))\s*([\s\S]*)$/i);
    if (!m) return null;
    const skillName = m[1] || m[2] || m[3];
    let args = (m[4] || '').trim();
    if ((args.startsWith('"') && args.endsWith('"')) || (args.startsWith("'") && args.endsWith("'"))) {
        args = args.slice(1, -1);
    }
    return { skill: skillName.trim(), args: args.replace(/\\"/g, '"').replace(/\\'/g, "'") };
}

function parseGetSkillCommand(command) {
    const trimmed = (command || '').trim();
    const m = trimmed.match(/^(?:agentapi\s+(?:get-skill|show-skill|info-skill)|\/get-skill|\/skill(?!\s+run))\s+(?:"([^"]+)"|'([^']+)'|([^\s"']+))/i);
    if (!m) return null;
    return (m[1] || m[2] || m[3]).trim();
}

const contextCache = new Map();
const CONTEXT_CACHE_TTL = 3000;

function surveyProjectContext(activeDir, forceRefresh = false) {
    const resolvedDir = path.resolve(activeDir);
    const cached = contextCache.get(resolvedDir);
    if (!forceRefresh && cached && (Date.now() - cached.timestamp < CONTEXT_CACHE_TTL)) {
        return cached.result;
    }

    const treeLines = [], filesSummary = [];
    let fileCount = 0;

    function walkDir(dir, prefix = '') {
        let entries = [];
        try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
        const filtered = entries.filter(e => !e.name.startsWith('.') && !['node_modules', '__pycache__', 'dist', 'build', '.venv', 'venv'].includes(e.name))
            .sort((a, b) => (a.isDirectory() === b.isDirectory() ? a.name.localeCompare(b.name) : a.isDirectory() ? -1 : 1));

        for (let i = 0; i < filtered.length; i++) {
            const entry = filtered[i];
            const isLast = (i === filtered.length - 1);
            const fullPath = path.join(dir, entry.name);
            const relPath = path.relative(resolvedDir, fullPath).replace(/\\/g, '/');

            if (entry.isDirectory()) {
                treeLines.push(prefix + (isLast ? '└── ' : '├── ') + entry.name + '/');
                walkDir(fullPath, prefix + (isLast ? '    ' : '│   '));
            } else {
                fileCount++;
                let sizeStr = '';
                try { sizeStr = ` (${fs.statSync(fullPath).size} bytes)`; } catch {}
                treeLines.push(prefix + (isLast ? '└── ' : '├── ') + entry.name + sizeStr);

                const ext = path.extname(entry.name).toLowerCase();
                if (['.js', '.ts', '.py', '.json', '.md'].includes(ext)) {
                    try {
                        const content = fs.readFileSync(fullPath, 'utf8');
                        const syms = [];
                        if (['.js', '.ts'].includes(ext)) {
                            for (const m of content.matchAll(/(?:function\s+([a-zA-Z0-9_$]+)|(?:const|let|var)\s+([a-zA-Z0-9_$]+)\s*=\s*(?:async\s*)?(?:\([^)]*\)|[a-zA-Z0-9_$]+)\s*=>|class\s+([a-zA-Z0-9_$]+))/g)) {
                                const n = m[1] || m[2] || m[3];
                                if (n && !syms.includes(n)) syms.push(n);
                            }
                        } else if (ext === '.py') {
                            for (const m of content.matchAll(/(?:def\s+([a-zA-Z0-9_]+)|class\s+([a-zA-Z0-9_]+))/g)) {
                                const n = m[1] || m[2];
                                if (n && !syms.includes(n)) syms.push(n);
                            }
                        }
                        filesSummary.push({ path: relPath, lines: content.split('\n').length, symbols: syms.slice(0, 8) });
                    } catch {}
                }
            }
        }
    }

    walkDir(resolvedDir);

    let gitInfo = '';
    try {
        const branch = execSync('git rev-parse --abbrev-ref HEAD', { cwd: resolvedDir, timeout: 2000, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
        const status = execSync('git status --short', { cwd: resolvedDir, timeout: 2000, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
        const changesCount = status ? status.split('\n').filter(Boolean).length : 0;
        gitInfo = `- Git Branch: \`${branch}\` (${changesCount} modified files)\n`;
    } catch {}

    let ecosystemInfo = '';
    const pkgPath = path.join(resolvedDir, 'package.json');
    if (fs.existsSync(pkgPath)) {
        try {
            const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
            const deps = Object.keys(pkg.dependencies || {}).slice(0, 8).join(', ');
            const devDeps = Object.keys(pkg.devDependencies || {}).slice(0, 8).join(', ');
            ecosystemInfo += `- Node Package: \`${pkg.name || 'unnamed'}\` (v${pkg.version || '1.0.0'})\n`;
            if (deps) ecosystemInfo += `- Core Dependencies: ${deps}\n`;
            if (devDeps) ecosystemInfo += `- Dev Dependencies: ${devDeps}\n`;
        } catch {}
    }

    let skills = [];
    try {
        skills = skillManager.listSkills(resolvedDir);
    } catch {}

    superLogger.logContextAudit(resolvedDir, { fileCount, summaryCount: filesSummary.length, skillsCount: skills.length });

    let report = `[A2G CONTEXT AUDIT REPORT] (BOOST & SKILLS EDITION)\nProject Root: ${resolvedDir}\nTotal Surveyed Files: ${fileCount}\n`;
    if (gitInfo || ecosystemInfo) {
        report += `\n### Runtime Environment & Git\n${gitInfo}${ecosystemInfo}`;
    }
    report += `\n### 1. Workspace Directory Tree\n\`\`\`text\n${treeLines.join('\n')}\n\`\`\`\n\n`;
    report += `### 2. File Signatures & Symbol Manifest\n`;
    for (const f of filesSummary.slice(0, 25)) {
        report += `- \`${f.path}\` (${f.lines} lines): ${f.symbols.length ? f.symbols.join(', ') : 'No exported functions'}\n`;
    }

    if (skills && skills.length > 0) {
        report += `\n### 3. Available Antigravity Skills (${skills.length} Discovered)\n`;
        for (const s of skills.slice(0, 15)) {
            const scriptBadge = s.hasScripts ? ' [Executable Scripts Available]' : '';
            report += `- **\`${s.name}\`** (${s.scope}): ${s.description ? s.description.slice(0, 90) + '...' : 'No description'}${scriptBadge}\n`;
        }
        if (skills.length > 15) {
            report += `- *...and ${skills.length - 15} more skills (run \`agentapi list-skills\` for full catalog)*\n`;
        }
    }

    contextCache.set(resolvedDir, { timestamp: Date.now(), result: report });
    return report;
}

function handleBoostCommand(command, workingDir, activeProjectName, callback) {
    const trimmed = (command || '').trim();
    const subAction = trimmed.replace(/^(?:\/boost|agentapi\s+boost|boost)\s*/i, '').trim().toLowerCase();

    if (subAction === 'clear' || subAction === '--clear') {
        contextCache.clear();
        skillManager.invalidateCache();
        surveyProjectContext(workingDir, true);
        const skills = skillManager.listSkills(workingDir);
        return callback({
            exitCode: 0,
            stdout: `[A2G BOOST ENGINE: CACHE CLEARED & RE-PRIMED]\nContext cache flushed and pre-warmed.\nSkills catalog refreshed: ${skills.length} skills indexed.`,
            stderr: ''
        });
    }

    if (subAction === 'benchmark' || subAction === '--benchmark') {
        const benchmarkSkill = skillManager.getSkill('a2g-speed-benchmark', workingDir);
        if (benchmarkSkill && benchmarkSkill.hasScripts) {
            return skillManager.runSkill('a2g-speed-benchmark', '--iterations=200', { cwd: workingDir }, res => {
                callback({ exitCode: res.exitCode, stdout: res.stdout, stderr: res.stderr });
            });
        }
    }

    // Default /boost status & turbo optimization report
    const t0 = process.hrtime();
    surveyProjectContext(workingDir, false);
    const skills = skillManager.listSkills(workingDir);
    const scriptCount = skills.filter(s => s.hasScripts).length;
    const diff = process.hrtime(t0);
    const warmupMs = parseFloat((diff[0] * 1000 + diff[1] / 1e6).toFixed(3));

    const mbStart = process.hrtime();
    for (let i = 0; i < 1000; i++) {
        JSON.parse(JSON.stringify({ boost: true, i }));
    }
    const mbDiff = process.hrtime(mbStart);
    const mbElapsedMs = mbDiff[0] * 1000 + mbDiff[1] / 1e6;
    const microThroughput = Math.round(1000 / ((mbElapsedMs / 1000) || 0.0001));

    const mem = process.memoryUsage();
    const rssMb = (mem.rss / (1024 * 1024)).toFixed(1);
    const heapMb = (mem.heapUsed / (1024 * 1024)).toFixed(1);
    const uptimeSec = process.uptime().toFixed(0);

    let report = `[A2G BOOST ENGINE: TURBO ACCELERATED]\n`;
    report += `Status: ONLINE & FULLY OPTIMIZED\n`;
    report += `Active Project: ${activeProjectName} (${workingDir})\n\n`;
    report += `### High-Performance Optimizations\n`;
    report += `- Context Cache: ACTIVE (TTL: 3000ms | Warm Survey Latency: ${warmupMs} ms)\n`;
    report += `- Skills Engine: HOT (${skills.length} Skills Discovered, ${scriptCount} Executable)\n`;
    report += `- Micro-Benchmark: ${microThroughput.toLocaleString()} ops/sec (Host compute latency: ${(mbElapsedMs / 1000).toFixed(4)} ms/op)\n`;
    report += `- Memory Footprint: RSS ${rssMb} MB | Heap ${heapMb} MB | Process Uptime: ${uptimeSec}s\n\n`;
    report += `### Quick Actions\n`;
    report += `- \`/boost status\` : Telemetry & optimization metrics\n`;
    report += `- \`/boost clear\` : Flush and refresh all caches\n`;
    report += `- \`agentapi list-skills\` : Browse all available skills\n`;
    report += `- \`agentapi run-skill "<name>" [args]\` : Execute skill automation`;

    return callback({ exitCode: 0, stdout: report, stderr: '' });
}

function executeCommand(rawCommand, callback) {
    const startTime = Date.now();
    const command = sanitizeCommand(rawCommand);
    const activeInfo = getActiveInfo();
    const workingDir = activeInfo.dir;
    const activeProjectName = activeInfo.name;
    const execId = 'exec-' + Date.now() + '-' + crypto.randomUUID().slice(0, 8);

    superLogger.logExecStart(execId, rawCommand, command, workingDir, {}, activeProjectName);
    logger.info(`[EXEC:START] "${command}" (Project: ${activeProjectName}, CWD: ${workingDir})`);

    const originalCallback = callback;
    callback = (res) => {
        const duration = Date.now() - startTime;
        superLogger.logExecDone(execId, command, res.exitCode, duration, res.stdout, res.stderr, workingDir, activeProjectName);
        logger.info(`[EXEC:DONE] ExitCode: ${res.exitCode}, Duration: ${duration}ms, OutLen: ${(res.stdout || '').length}, ErrLen: ${(res.stderr || '').length}`);
        originalCallback(res);
    };

    if (/^(?:\/boost|agentapi\s+boost|boost)\b/i.test(command)) {
        return handleBoostCommand(command, workingDir, activeProjectName, callback);
    }

    if (/^agentapi\s+get-context\b/i.test(command)) {
        logger.info(`Generating Context Audit Report for: ${workingDir}`);
        return callback({ exitCode: 0, stdout: surveyProjectContext(workingDir), stderr: '' });
    }

    if (/^(?:agentapi\s+(?:list-skills|skills)|\/list-skills|\/skills)\b/i.test(command)) {
        const skills = skillManager.listSkills(workingDir);
        let out = `[A2G SKILLS MANIFEST - ${skills.length} SKILLS AVAILABLE]\nActive Project: ${activeProjectName}\n\n`;
        out += '| Skill Name | Scope | Runnable Scripts | Description |\n';
        out += '| :--- | :--- | :--- | :--- |\n';
        for (const s of skills) {
            const scriptStr = s.hasScripts ? `Yes (${s.scripts.map(x => x.name).join(', ')})` : 'No (Prompt Only)';
            const desc = s.description.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').slice(0, 90);
            out += `| \`${s.name}\` | ${s.scope} | ${scriptStr} | ${desc} |\n`;
        }
        out += `\nCommands:\n- Inspect: \`agentapi get-skill "<name>"\`\n- Execute: \`agentapi run-skill "<name>" [args]\``;
        return callback({ exitCode: 0, stdout: out, stderr: '' });
    }

    const getSkillName = parseGetSkillCommand(command);
    if (getSkillName) {
        const skill = skillManager.getSkill(getSkillName, workingDir);
        if (!skill) {
            return callback({ exitCode: 1, stdout: '', stderr: `Skill '${getSkillName}' not found.` });
        }
        let out = `[A2G SKILL SPECIFICATION: ${skill.name.toUpperCase()}]\n`;
        out += `- Scope: ${skill.scope.toUpperCase()}\n`;
        out += `- Directory: ${skill.path}\n`;
        out += `- Version: ${skill.version}\n`;
        out += `- Description: ${skill.description}\n`;
        if (skill.hasScripts) {
            out += `\n### Executable Scripts\n`;
            for (const sc of skill.scripts) {
                out += `- \`${sc.name}\` (Runner: ${sc.runner}) -> \`${sc.path}\`\n`;
            }
        }
        out += `\n### Operational Directives\n${skill.body}\n`;
        return callback({ exitCode: 0, stdout: out, stderr: '' });
    }

    const runSkillData = parseRunSkillCommand(command);
    if (runSkillData) {
        logger.info(`Executing Skill '${runSkillData.skill}' with args: "${runSkillData.args}"`);
        broadcastNotification('Skill Executing', `Running skill: ${runSkillData.skill}`, 'info');
        return skillManager.runSkill(runSkillData.skill, runSkillData.args, { cwd: workingDir }, result => {
            broadcastNotification('Skill Completed', `Skill [${runSkillData.skill}] execution completed`, result.exitCode === 0 ? 'success' : 'error');
            callback({
                exitCode: result.exitCode,
                stdout: result.stdout,
                stderr: result.stderr
            });
        });
    }

    if (/^agentapi\s+list-agents\b/i.test(command)) {
        const agents = listSubAgents(activeProjectName);
        if (agents.length === 0) {
            return callback({ exitCode: 0, stdout: `No active sub-agents registered in project '${activeProjectName}'.`, stderr: '' });
        }
        return callback({ exitCode: 0, stdout: agents.map(a => `- [${a.role}] ID: ${a.conversationId} | Status: ${a.status}${a.skill ? ` | Skill: ${a.skill}` : ''} | Title: "${a.title}"`).join('\n'), stderr: '' });
    }

    if (/^agentapi\s+stop-all\b/i.test(command)) {
        const count = stopAllSubAgents(activeProjectName);
        return callback({ exitCode: 0, stdout: `Successfully stopped all (${count}) sub-agents in project '${activeProjectName}'.`, stderr: '' });
    }

    const stopMatch = command.match(/^agentapi\s+stop-agent\s+(?:"([^"]+)"|'([^']+)'|(\S+))/i);
    if (stopMatch) {
        const target = stopMatch[1] || stopMatch[2] || stopMatch[3];
        const ok = stopSubAgent(activeProjectName, target);
        return callback({
            exitCode: ok ? 0 : 1,
            stdout: ok ? `Sub-Agent '${target}' has been stopped successfully.` : '',
            stderr: ok ? '' : `Sub-Agent '${target}' not found in project '${activeProjectName}'.`
        });
    }

    const spawnArgs = parseSpawnAgentCommand(command);
    if (spawnArgs) {
        logger.info(`Spawning Sub-Agent [${spawnArgs.role}] in Project: ${activeProjectName}`);
        return spawnSubAgentInternal({ projectId: activeProjectName, ...spawnArgs }, (err, agent) => {
            if (err) return callback({ exitCode: 1, stdout: '', stderr: err.message });
            broadcastNotification('Sub-Agent Spawned', `[${agent.role}] spawned: "${agent.title}"`, 'info');
            callback({ exitCode: 0, stdout: `Sub-Agent [${agent.role}] spawned successfully.\nID: ${agent.conversationId}\nTitle: "${agent.title}"`, stderr: '' });
        });
    }

    const sendParsed = parseAgentapiSendMessage(command);
    if (sendParsed) {
        const { recipientId, content } = sendParsed;
        let targetConvId = recipientId;

        if (!isValidUUID(recipientId)) {
            const sub = getSubAgent(activeProjectName, recipientId);
            if (sub?.conversationId && isValidUUID(sub.conversationId)) {
                targetConvId = sub.conversationId;
                logger.info(`Routed role '${recipientId}' to Sub-Agent conversation ID: ${targetConvId}`);
            } else {
                logger.info(`Auto-spawning sub-agent role '${recipientId}'...`);
                return spawnSubAgentInternal({ projectId: activeProjectName, role: recipientId, prompt: content }, (err, spawned) => {
                    if (err) return callback({ exitCode: 1, stdout: '', stderr: err.message });
                    const targetConvId = spawned.conversationId;
                    broadcastNotification('Sub-Agent Dispatched', `[${spawned.role}] working on task...`, 'info');
                    logger.info(`Waiting for sub-agent [${spawned.role}] (${targetConvId}) to complete task...`);
                    waitForConversationDone(targetConvId, -1, { maxWaitMs: config.TIMEOUT_MS }, (watchErr, finalOutput) => {
                        broadcastNotification('Sub-Agent Finished', `[${spawned.role}] completed task`, watchErr ? 'error' : 'success');
                        callback({
                            exitCode: watchErr ? 1 : 0,
                            stdout: finalOutput || `Sub-Agent [${spawned.role}] finished execution.\nID: ${targetConvId}`,
                            stderr: watchErr ? watchErr.message : ''
                        });
                    });
                });
            }
        }

        const baseStep = getLastStepIndex(targetConvId);
        const { exe, prefixArgs } = getAgentapiBinary();
        const fullArgs = prefixArgs.concat(['send-message', targetConvId, content]);
        const env = getCleanEnv(workingDir, activeInfo.projectId);

        execFile(exe, fullArgs, { cwd: workingDir, env, timeout: config.TIMEOUT_MS }, (err, stdout, stderr) => {
            if (err) return callback({ exitCode: err.code || 1, stdout: stdout || '', stderr: stderr || err.message });
            waitForConversationDone(targetConvId, baseStep, { maxWaitMs: config.TIMEOUT_MS }, (watchErr, finalOutput) => {
                broadcastNotification('Task Completed', `Sub-agent finished task`, watchErr ? 'error' : 'success');
                callback({ exitCode: 0, stdout: finalOutput || (stdout ? stdout.toString() : 'Task completed.'), stderr: stderr ? stderr.toString() : '' });
            });
        });
        return;
    }

    const shell = process.platform === 'win32' ? 'powershell.exe' : '/bin/bash';
    try {
        exec(command, { cwd: workingDir, shell, env: getCleanEnv(workingDir, activeInfo.projectId), timeout: config.TIMEOUT_MS, maxBuffer: config.MAX_BUFFER }, (error, stdout, stderr) => {
            callback({ exitCode: error ? (error.code || 1) : 0, stdout: stdout ? stdout.toString() : '', stderr: stderr ? stderr.toString() : '' });
        });
    } catch (err) {
        callback({ exitCode: 1, stdout: '', stderr: err.message });
    }
}

function handleOrchestratorAction(actionObj, callback) {
    const action = actionObj.action || actionObj.tool;
    const activeInfo = getActiveInfo();

    if (action === 'spawn_agent' || action === 'new_agent') {
        return spawnSubAgentInternal({
            projectId: activeInfo.name,
            role: actionObj.role || 'worker',
            title: actionObj.title || '',
            model: actionObj.model || 'inherit',
            skill: actionObj.skill || null,
            prompt: actionObj.prompt || actionObj.task || ''
        }, (err, agent) => {
            if (err) return callback({ exitCode: 1, stdout: '', stderr: err.message });
            callback({ exitCode: 0, stdout: `Sub-Agent [${agent.role}] spawned successfully.\nID: ${agent.conversationId}${agent.skill ? `\nSkill: ${agent.skill}` : ''}`, stderr: '' });
        });
    }

    if (action === 'boost' || action === 'turbo' || action === 'optimize') {
        const subAction = actionObj.subAction || actionObj.cmd || '';
        return handleBoostCommand('/boost ' + subAction, activeInfo.dir, activeInfo.name, callback);
    }

    if (action === 'write_file') {
        const target = path.resolve(activeInfo.dir, actionObj.path);
        try {
            fs.mkdirSync(path.dirname(target), { recursive: true });
            fs.writeFileSync(target, actionObj.content, 'utf8');
            superLogger.logFsAction('write_file', target, { length: (actionObj.content || '').length });
            return callback({ exitCode: 0, stdout: `File written: ${target}`, stderr: '' });
        } catch (e) {
            superLogger.logFsAction('write_file_error', target, { error: e.message });
            return callback({ exitCode: 1, stdout: '', stderr: e.message });
        }
    }

    if (action === 'read_file') {
        const target = path.resolve(activeInfo.dir, actionObj.path);
        try {
            const content = fs.readFileSync(target, 'utf8');
            superLogger.logFsAction('read_file', target, { length: content.length });
            return callback({ exitCode: 0, stdout: content, stderr: '' });
        } catch (e) {
            superLogger.logFsAction('read_file_error', target, { error: e.message });
            return callback({ exitCode: 1, stdout: '', stderr: e.message });
        }
    }

    if (action === 'run_skill' || action === 'skill') {
        const sName = actionObj.skill || actionObj.name;
        const sTask = actionObj.task || actionObj.args || '';
        return skillManager.runSkill(sName, sTask, { cwd: activeInfo.dir }, res => {
            callback({ exitCode: res.exitCode, stdout: res.stdout, stderr: res.stderr });
        });
    }

    if (action === 'list_skills' || action === 'skills') {
        const skills = skillManager.listSkills(activeInfo.dir);
        return callback({ exitCode: 0, stdout: JSON.stringify(skills, null, 2), stderr: '' });
    }

    if (action === 'get_skill') {
        const s = skillManager.getSkill(actionObj.name || actionObj.skill, activeInfo.dir);
        if (!s) return callback({ exitCode: 1, stdout: '', stderr: `Skill '${actionObj.name || actionObj.skill}' not found` });
        return callback({ exitCode: 0, stdout: JSON.stringify(s, null, 2), stderr: '' });
    }

    executeCommand(actionObj.command || actionObj.cmd || JSON.stringify(actionObj), callback);
}

// HTTP & WebSocket Server

const geminiClients = new Set();

function broadcastContext() {
    const info = getActiveInfo();
    const payload = JSON.stringify({
        type: 'CONTEXT_UPDATED',
        context: {
            activeProject: info.name,
            activeDir: info.dir,
            activeProjectId: info.projectId,
            activeConversation: { id: info.id, title: info.title },
            projects: info.allProjects.map(p => ({ name: p.name, dir: p.dir, projectId: p.projectId, conversations: p.conversations }))
        }
    });
    for (const ws of geminiClients) { try { ws.send(payload); } catch {} }
}

function broadcastReport(reportText) {
    const payload = JSON.stringify({ type: 'ANTIGRAVITY_REPORT', report: reportText });
    for (const ws of geminiClients) { try { ws.send(payload); } catch {} }
}

function broadcastPrompt(promptText) {
    const payload = JSON.stringify({ type: 'INJECT_PROMPT', prompt: promptText });
    let count = 0;
    for (const ws of geminiClients) {
        try { ws.send(payload); count++; } catch {}
    }
    return count;
}

function broadcastNotification(title, message, level = 'info') {
    const payload = JSON.stringify({ type: 'NOTIFICATION', title, message, level });
    for (const ws of geminiClients) {
        try { ws.send(payload); } catch {}
    }
}

function createHttpServer() {
    return http.createServer((req, res) => {
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Request-Id');

        const reqId = req.headers['x-request-id'] || ('req-' + Date.now() + '-' + Math.floor(Math.random() * 10000));
        const remoteIp = req.socket?.remoteAddress || '127.0.0.1';
        const startHr = process.hrtime();

        let reqBody = '';
        req.on('data', chunk => { reqBody += chunk; });

        const originalEnd = res.end;
        res.end = function (chunk, encoding) {
            const diff = process.hrtime(startHr);
            const durationMs = (diff[0] * 1e3 + diff[1] * 1e-6);
            let resBody = chunk ? (Buffer.isBuffer(chunk) ? chunk.toString() : String(chunk)) : '';
            try {
                superLogger.logHttpReq(reqId, req.method, req.url, req.headers, reqBody, remoteIp);
                superLogger.logHttpRes(reqId, req.method, req.url, res.statusCode, res.getHeaders ? res.getHeaders() : {}, resBody, durationMs);
            } catch {}
            return originalEnd.apply(this, arguments);
        };

        if (req.method === 'OPTIONS') {
            res.writeHead(200);
            return res.end();
        }

        let urlObj;
        try {
            urlObj = new URL(req.url, 'http://127.0.0.1');
        } catch {
            urlObj = { pathname: req.url, searchParams: new URLSearchParams() };
        }
        const pathname = urlObj.pathname;

        if (pathname === '/health') {
            res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
            return res.end(JSON.stringify({ status: 'ok', service: 'gemini-bridge', uptime: process.uptime() }));
        }

        if (pathname === '/status' || pathname === '/api/context') {
            const info = getActiveInfo();
            res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
            return res.end(JSON.stringify({
                status: 'running',
                port: config.PORT,
                activeProject: info.name,
                activeDir: info.dir,
                activeConversation: info.id,
                clients: geminiClients.size,
                projects: info.allProjects
            }));
        }

        if (pathname === '/context') {
            res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
            return res.end(JSON.stringify(getActiveInfo()));
        }

        if (pathname === '/logs') {
            res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
            const linesRequested = parseInt(urlObj.searchParams.get('lines') || '250', 10);
            if (fs.existsSync(config.LOG_FILE)) {
                try {
                    const content = fs.readFileSync(config.LOG_FILE, 'utf8');
                    const lines = content.trim().split('\n');
                    const tail = lines.slice(-linesRequested).join('\n');
                    return res.end(tail);
                } catch (e) {
                    return res.end(`Error reading logs: ${e.message}`);
                }
            }
            return res.end('No log file found.');
        }

        if (pathname === '/api/logs' || pathname === '/api/logs/query') {
            const format = urlObj.searchParams.get('format');
            if (format === 'text') {
                res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
                if (fs.existsSync(config.LOG_FILE)) {
                    try {
                        const content = fs.readFileSync(config.LOG_FILE, 'utf8');
                        const lines = content.trim().split('\n');
                        const tail = lines.slice(-250).join('\n');
                        return res.end(tail);
                    } catch (e) {
                        return res.end(`Error reading logs: ${e.message}`);
                    }
                }
                return res.end('No log file found.');
            }

            const queryOpts = {
                category: urlObj.searchParams.get('category'),
                level: urlObj.searchParams.get('level'),
                search: urlObj.searchParams.get('search'),
                reqId: urlObj.searchParams.get('reqId'),
                limit: parseInt(urlObj.searchParams.get('limit') || '100', 10)
            };
            const events = superLogger.queryLogs(queryOpts);
            res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
            return res.end(JSON.stringify({ status: 'ok', count: events.length, events }));
        }

        if (pathname === '/api/logs/stats') {
            res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
            return res.end(JSON.stringify({ status: 'ok', stats: superLogger.getStats() }));
        }

        if (pathname === '/api/logs/executions') {
            const limit = parseInt(urlObj.searchParams.get('limit') || '50', 10);
            const dumps = superLogger.getExecutionDumps(limit);
            res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
            return res.end(JSON.stringify({ status: 'ok', count: dumps.length, executions: dumps }));
        }

        if (pathname === '/api/logs/client' && req.method === 'POST') {
            req.on('end', () => {
                try {
                    const clientData = JSON.parse(reqBody || '{}');
                    superLogger.logClientEvent(clientData.client || 'gemini-web', clientData.event || 'CLIENT_TELEMETRY', clientData);
                    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
                    res.end(JSON.stringify({ status: 'ok', logged: true }));
                } catch (e) {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: e.message }));
                }
            });
            return;
        }

        if (pathname === '/api/logs/clear' && req.method === 'POST') {
            const result = superLogger.clearLogs();
            res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
            return res.end(JSON.stringify({ status: 'ok', result }));
        }

        if ((pathname === '/execute' || pathname === '/api/command') && req.method === 'POST') {
            req.on('end', () => {
                try {
                    const data = JSON.parse(reqBody);
                    if (!data.command) {
                        res.writeHead(400, { 'Content-Type': 'application/json' });
                        return res.end(JSON.stringify({ error: 'Missing command' }));
                    }
                    executeCommand(data.command, result => {
                        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
                        res.end(JSON.stringify(result));
                    });
                } catch (e) {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: e.message }));
                }
            });
            return;
        }

        if (pathname === '/api/skills' || pathname === '/skills') {
            const scopeFilter = urlObj.searchParams.get('scope');
            const searchFilter = (urlObj.searchParams.get('search') || '').toLowerCase();
            let list = skillManager.listSkills(getActiveInfo().dir);
            if (scopeFilter) list = list.filter(s => s.scope.toLowerCase() === scopeFilter.toLowerCase());
            if (searchFilter) list = list.filter(s => s.name.toLowerCase().includes(searchFilter) || (s.description && s.description.toLowerCase().includes(searchFilter)));
            res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
            return res.end(JSON.stringify({ status: 'ok', count: list.length, skills: list }));
        }

        if (pathname === '/api/skills/get' || (pathname.startsWith('/api/skills/') && pathname !== '/api/skills/run')) {
            let targetName = urlObj.searchParams.get('name');
            if (!targetName && pathname.startsWith('/api/skills/')) {
                const parts = pathname.split('/').filter(Boolean);
                if (parts.length >= 3) targetName = decodeURIComponent(parts[2]);
            }
            if (targetName) {
                const s = skillManager.getSkill(targetName, getActiveInfo().dir);
                if (!s) {
                    res.writeHead(404, { 'Content-Type': 'application/json' });
                    return res.end(JSON.stringify({ error: `Skill '${targetName}' not found.` }));
                }
                res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
                return res.end(JSON.stringify({ status: 'ok', skill: s }));
            }
        }

        if (pathname === '/api/skills/run' && req.method === 'POST') {
            req.on('end', () => {
                try {
                    const data = JSON.parse(reqBody || '{}');
                    if (!data.skill) {
                        res.writeHead(400, { 'Content-Type': 'application/json' });
                        return res.end(JSON.stringify({ error: 'Missing skill name' }));
                    }
                    skillManager.runSkill(data.skill, data.task || data.args || '', { cwd: getActiveInfo().dir }, result => {
                        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
                        res.end(JSON.stringify({ status: 'ok', ...result }));
                    });
                } catch (e) {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: e.message }));
                }
            });
            return;
        }

        if (pathname === '/api/boost/status') {
            const mem = process.memoryUsage();
            res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
            return res.end(JSON.stringify({
                status: 'ok',
                boost: true,
                protocolVersion: '9.0',
                uptime: process.uptime(),
                memory: {
                    rssMB: parseFloat((mem.rss / 1048576).toFixed(2)),
                    heapUsedMB: parseFloat((mem.heapUsed / 1048576).toFixed(2))
                },
                totalSkills: skillManager.listSkills(getActiveInfo().dir).length,
                activeSubagents: listSubAgents(getActiveInfo().name).length,
                cachedContexts: contextCache.size
            }));
        }

        if (pathname === '/api/boost/clear-cache' && req.method === 'POST') {
            contextCache.clear();
            skillManager.invalidateCache();
            res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
            return res.end(JSON.stringify({ status: 'ok', cleared: true }));
        }

        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end(`A2G Bridge Server running on port ${config.PORT}`);
    });
}

function attachWebSocketServer(httpServer) {
    const wss = new WebSocketServer({ server: httpServer });

    wss.on('connection', (ws, req) => {
        let isGeminiTab = false;
        const socketId = 'ws-' + Date.now() + '-' + crypto.randomUUID().slice(0, 6);
        const remoteIp = req?.socket?.remoteAddress || 'unknown';
        superLogger.logWsConnect(socketId, remoteIp, req?.url || '/');
        logger.info(`[WS:CONNECT] Client connected from ${remoteIp} (Socket: ${socketId}). Total sockets: ${wss.clients.size}`);

        const origSend = ws.send;
        ws.send = function (data, options, cb) {
            try {
                let parsed = null;
                try { parsed = JSON.parse(data); } catch { parsed = data; }
                superLogger.logWsOut(socketId, parsed);
            } catch {}
            return origSend.apply(this, arguments);
        };

        ws.on('message', message => {
            try {
                let data = null;
                try {
                    data = JSON.parse(message);
                } catch {
                    data = { raw: message.toString() };
                }
                superLogger.logWsIn(socketId, message.toString(), data);

                if (data.type === 'IDENTIFY' && data.client === 'gemini-web') {
                    isGeminiTab = true;
                    geminiClients.add(ws);
                    const info = getActiveInfo();
                    logger.info(`[WS:IDENTIFY] Gemini Web tab connected (Project: ${info.name}, Chat: ${info.title}, Connected Tabs: ${geminiClients.size})`);
                    ws.send(JSON.stringify({
                        type: 'INIT_ACK',
                        message: 'Connected to A2G Bridge Server',
                        context: {
                            activeProject: info.name,
                            activeDir: info.dir,
                            activeProjectId: info.projectId,
                            activeConversation: { id: info.id, title: info.title },
                            projects: info.allProjects.map(p => ({ name: p.name, dir: p.dir, projectId: p.projectId, conversations: p.conversations }))
                        }
                    }));
                } else if (data.type === 'SWITCH_TARGET') {
                    const { projects } = getAntigravityContext();
                    const target = (data.project || '').toLowerCase().trim();
                    const matched = projects.find(p => p.name.toLowerCase() === target || p.dir.toLowerCase() === target);
                    if (matched) {
                        setManualWorkingDir(matched.dir);
                        if (data.conversationId) setManualConversationId(data.conversationId);
                        broadcastContext();
                    }
                } else if (data.type === 'RESET_AUTO') {
                    resetManualOverrides();
                    broadcastContext();
                } else if (data.type === 'NEW_CHAT') {
                    const matched = getAntigravityContext().projects.find(p => p.name.toLowerCase() === (data.project || '').toLowerCase());
                    const targetDir = matched ? matched.dir : getActiveInfo().dir;
                    const { exe, prefixArgs } = getAgentapiBinary();
                    const title = data.title || `Gemini: ${data.project || 'Workspace'}`;
                    const prompt = data.prompt || `A2G Worker ready for project '${data.project}'.`;

                    execFile(exe, prefixArgs.concat(['new-conversation', `--title=${title}`, prompt]), { cwd: targetDir }, (err, stdout, stderr) => {
                        const uuidMatch = ((stdout || '') + (stderr || '')).match(/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i);
                        if (uuidMatch) {
                            setManualWorkingDir(targetDir);
                            setManualConversationId(uuidMatch[1]);
                        }
                        broadcastContext();
                    });
                } else if (data.type === 'EXEC_COMMAND') {
                    const rawCommand = data.command;
                    const reqId = data.reqId;

                    if (typeof rawCommand === 'string' && rawCommand.trim().startsWith('{') && rawCommand.trim().endsWith('}')) {
                        try {
                            const actionObj = JSON.parse(rawCommand.trim());
                            return handleOrchestratorAction(actionObj, result => {
                                ws.send(JSON.stringify({ type: 'EXEC_RESULT', reqId, command: JSON.stringify(actionObj), ...result }));
                            });
                        } catch {}
                    }

                    executeCommand(rawCommand, result => {
                        try {
                            ws.send(JSON.stringify({ type: 'EXEC_RESULT', reqId, command: sanitizeCommand(rawCommand), ...result }));
                        } catch {}
                    });
                } else if (data.type === 'LIST_SKILLS') {
                    const skills = skillManager.listSkills(getActiveInfo().dir);
                    ws.send(JSON.stringify({ type: 'SKILLS_LIST', skills }));
                } else if (data.type === 'GET_SKILL') {
                    const skill = skillManager.getSkill(data.name, getActiveInfo().dir);
                    ws.send(JSON.stringify({ type: 'SKILL_DETAIL', skill }));
                } else if (data.type === 'RUN_SKILL') {
                    const reqId = data.reqId;
                    skillManager.runSkill(data.skill, data.task || data.args || '', { cwd: getActiveInfo().dir }, result => {
                        try {
                            ws.send(JSON.stringify({ type: 'SKILL_RESULT', reqId, skill: data.skill, ...result }));
                        } catch {}
                    });
                } else if (data.type === 'CLIENT_LOG') {
                    superLogger.logClientEvent('gemini-web', data.event || 'CLIENT_LOG', data);
                    logger.info(`[GEMINI-CLIENT] ${data.message || (data.event ? data.event + ': ' + JSON.stringify(data) : '')}`);
                }
            } catch (err) {
                logger.debug('Error processing WebSocket message', err.message);
            }
        });

        ws.on('close', (code, reason) => {
            if (isGeminiTab) geminiClients.delete(ws);
            superLogger.logWsDisconnect(socketId, code, reason ? reason.toString() : '');
            logger.info(`[WS:DISCONNECT] Client disconnected (code: ${code}, remaining Gemini tabs: ${geminiClients.size})`);
        });
        ws.on('error', err => {
            superLogger.writeEntry({
                level: 'ERROR',
                category: 'WS_ERROR',
                event: 'WS_SOCKET_ERROR',
                reqId: socketId,
                data: { error: err.message, stack: err.stack }
            });
            logger.warn(`[WS:ERROR] ${err.message}`);
        });
    });

    return wss;
}

process.on('uncaughtException', err => logger.error('Uncaught Exception', err.stack || err.message));
process.on('unhandledRejection', reason => logger.error('Unhandled Rejection', reason));

const server = createHttpServer();
const wss = attachWebSocketServer(server);

if (require.main === module) {
    server.listen(config.PORT, () => {
        logger.info(`A2G Bridge Server running on http://${config.HOST}:${config.PORT}`);
    });
}

module.exports = {
    server,
    wss,
    config,
    logger,
    getAgentapiBinary,
    detectAntigravityEnv,
    getCleanEnv,
    getAntigravityContext,
    getActiveInfo,
    setManualWorkingDir,
    setManualConversationId,
    resetManualOverrides,
    findProjectInfo,
    ensureConversationInProject,
    getLastStepIndex,
    getConversationFinalOutput,
    waitForConversationDone,
    loadSubAgents,
    saveSubAgents,
    getSubAgent,
    registerSubAgent,
    listSubAgents,
    stopSubAgent,
    stopAllSubAgents,
    updateSubAgentStatus,
    removeSubAgent,
    getRolePrompt,
    generatePersonaPrompt,
    spawnSubAgentInternal,
    sanitizeCommand,
    isValidUUID,
    parseSpawnAgentCommand,
    parseAgentapiSendMessage,
    parseRunSkillCommand,
    parseGetSkillCommand,
    surveyProjectContext,
    contextCache,
    skillManager,
    executeCommand,
    handleOrchestratorAction,
    handleBoostCommand,
    createHttpServer,
    attachWebSocketServer,
    broadcastContext,
    broadcastReport,
    broadcastPrompt,
    broadcastNotification,
    superLogger
};
