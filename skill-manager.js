/**
 * @file skill-manager.js
 * @description Advanced Skill Execution & Management Engine for A2G Bridge.
 * Discovers, parses, validates, and executes Antigravity skills from workspace,
 * global user config, and installed plugins with safe argument parsing and
 * resilient execution.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFile } = require('child_process');
const { superLogger } = require('./super-logger');

const USER_HOME = process.env.USERPROFILE || process.env.HOME || '';

/**
 * Safely tokenizes a command-line argument string into an array of arguments,
 * respecting single and double quotes without invoking an OS shell.
 * @param {string} argsStr
 * @returns {Array<string>}
 */
function tokenizeArgs(argsStr) {
    if (!argsStr || typeof argsStr !== 'string') return [];
    const tokens = [];
    let current = '';
    let inQuote = null;
    let escape = false;

    for (let i = 0; i < argsStr.length; i++) {
        const char = argsStr[i];
        if (escape) {
            current += char;
            escape = false;
        } else if (char === '\\') {
            escape = true;
        } else if (inQuote) {
            if (char === inQuote) {
                inQuote = null;
            } else {
                current += char;
            }
        } else if (char === '"' || char === "'") {
            inQuote = char;
        } else if (/\s/.test(char)) {
            if (current.length > 0) {
                tokens.push(current);
                current = '';
            }
        } else {
            current += char;
        }
    }
    if (current.length > 0) {
        tokens.push(current);
    }
    return tokens;
}

class SkillManager {
    constructor(options = {}) {
        this.baseDir = options.baseDir || path.resolve(__dirname);
        this.cacheTTL = options.cacheTTL || 5000; // 5 seconds in-memory cache
        this.skillsCache = new Map(); // key: dir -> { timestamp, skills: Map }
        this.defaultTimeoutMs = options.defaultTimeoutMs || 60000; // 60s for script runs
        this.globalDirs = [
            path.join(USER_HOME, '.gemini', 'config', 'skills'),
            path.join(USER_HOME, '.gemini', 'antigravity', 'skills')
        ];
        this.pluginDirs = [
            path.join(USER_HOME, '.gemini', 'config', 'plugins')
        ];
    }

    /**
     * Parses YAML frontmatter between leading `---` delimiters with support for
     * UTF-8 BOM, comments, inline arrays, and folded multiline scalars.
     * @param {string} fileContent
     * @returns {{ frontmatter: Object, body: string }}
     */
    parseFrontmatter(fileContent) {
        if (!fileContent || typeof fileContent !== 'string') {
            return { frontmatter: {}, body: '' };
        }

        // Strip UTF-8 BOM
        const cleanContent = fileContent.replace(/^\uFEFF/, '').trimStart();

        const match = cleanContent.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
        if (!match) {
            return { frontmatter: {}, body: cleanContent.trim() };
        }

        const yamlBlock = match[1];
        const body = match[2].trim();
        const frontmatter = {};

        const lines = yamlBlock.split(/\r?\n/);
        let currentKey = null;
        let currentValue = '';
        let isMultiLine = false;
        let isArray = false;
        let currentArray = [];

        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];

            // Skip comments if not inside multiline scalar
            if (!isMultiLine && /^\s*#/.test(line)) {
                continue;
            }

            // Check for list item '- item'
            const listMatch = line.match(/^\s*-\s+(.*)$/);
            if (listMatch && currentKey) {
                if (!isArray) {
                    isArray = true;
                    currentArray = [];
                }
                const itemVal = listMatch[1].trim().replace(/^['"](.*)['"]$/, '$1');
                currentArray.push(itemVal);
                continue;
            }

            // Check for key: value
            const keyMatch = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
            if (keyMatch) {
                // Save previous key
                if (currentKey) {
                    if (isArray) {
                        frontmatter[currentKey] = currentArray;
                    } else {
                        frontmatter[currentKey] = currentValue.trim();
                    }
                }
                currentKey = keyMatch[1];
                isArray = false;
                currentArray = [];
                const rest = keyMatch[2].trim();

                if (rest === '>' || rest === '|' || rest === '') {
                    isMultiLine = true;
                    currentValue = '';
                } else if (rest.startsWith('[') && rest.endsWith(']')) {
                    isMultiLine = false;
                    const items = rest.slice(1, -1).split(',').map(s => s.trim().replace(/^['"](.*)['"]$/, '$1')).filter(Boolean);
                    frontmatter[currentKey] = items;
                    currentKey = null;
                } else {
                    isMultiLine = false;
                    let val = rest;
                    if (!val.startsWith('"') && !val.startsWith("'")) {
                        const hashIdx = val.indexOf(' #');
                        if (hashIdx !== -1) val = val.slice(0, hashIdx).trim();
                    }
                    currentValue = val.replace(/^['"](.*)['"]$/, '$1');
                }
            } else if (isMultiLine && currentKey && !isArray) {
                const trimmed = line.trim();
                if (trimmed) {
                    currentValue += (currentValue ? ' ' : '') + trimmed;
                }
            }
        }

        if (currentKey) {
            if (isArray) {
                frontmatter[currentKey] = currentArray;
            } else {
                frontmatter[currentKey] = currentValue.trim();
            }
        }

        return { frontmatter, body };
    }

    /**
     * Finds executable scripts in a skill directory or its scripts/ subfolder.
     * @param {string} skillDir
     * @returns {Array<{ name: string, path: string, ext: string, runner: string }>}
     */
    findSkillScripts(skillDir) {
        const scripts = [];
        const seenNames = new Set();

        const addScriptIfSupported = (filePath, fileName) => {
            const ext = path.extname(fileName).toLowerCase();
            let runner = null;
            if (['.js', '.mjs', '.cjs'].includes(ext)) runner = 'node';
            else if (['.py', '.pyw'].includes(ext)) runner = 'python';
            else if (['.ps1'].includes(ext)) runner = 'powershell';
            else if (['.sh', '.bash'].includes(ext)) runner = 'bash';
            else if (['.cmd', '.bat'].includes(ext)) runner = 'cmd';

            if (runner && !seenNames.has(fileName.toLowerCase())) {
                seenNames.add(fileName.toLowerCase());
                scripts.push({
                    name: fileName,
                    path: filePath,
                    ext,
                    runner
                });
            }
        };

        // 1. Check scripts/ subdirectory
        const scriptsDir = path.join(skillDir, 'scripts');
        if (fs.existsSync(scriptsDir)) {
            try {
                const entries = fs.readdirSync(scriptsDir, { withFileTypes: true });
                for (const entry of entries) {
                    if (entry.isFile()) {
                        addScriptIfSupported(path.join(scriptsDir, entry.name), entry.name);
                    }
                }
            } catch {}
        }

        // 2. Check root of skill directory for common entrypoints
        try {
            const rootEntries = fs.readdirSync(skillDir, { withFileTypes: true });
            for (const entry of rootEntries) {
                if (entry.isFile() && !entry.name.startsWith('.') && entry.name !== 'SKILL.md') {
                    const ext = path.extname(entry.name).toLowerCase();
                    if (['.js', '.py', '.ps1', '.sh', '.bat', '.cmd'].includes(ext)) {
                        addScriptIfSupported(path.join(skillDir, entry.name), entry.name);
                    }
                }
            }
        } catch {}

        return scripts;
    }

    /**
     * Inspects a directory to see if it represents a valid skill.
     * @param {string} skillDir
     * @param {'workspace'|'global'|'plugin'} scope
     * @returns {Object|null}
     */
    inspectSkillDirectory(skillDir, scope = 'workspace') {
        const skillMd = path.join(skillDir, 'SKILL.md');
        if (!fs.existsSync(skillMd)) return null;

        try {
            const content = fs.readFileSync(skillMd, 'utf8');
            const { frontmatter, body } = this.parseFrontmatter(content);
            const dirName = path.basename(skillDir);
            const name = (frontmatter.name || dirName).trim();
            const description = (frontmatter.description || '').trim();
            const scripts = this.findSkillScripts(skillDir);

            return {
                name,
                dirName,
                scope,
                path: skillDir,
                skillMdPath: skillMd,
                description,
                version: frontmatter.version || '1.0.0',
                author: frontmatter.author || 'A2G Community',
                frontmatter,
                body,
                scripts,
                hasScripts: scripts.length > 0
            };
        } catch (err) {
            superLogger.writeEntry({
                level: 'WARN',
                category: 'SKILL',
                event: 'PARSE_FAILED',
                data: { skillDir, error: err.message }
            });
            return null;
        }
    }

    /**
     * Scans a root directory containing skill folders.
     * @param {string} rootDir
     * @param {'workspace'|'global'|'plugin'} scope
     * @param {Map<string, Object>} outputMap
     */
    _scanSkillsFolder(rootDir, scope, outputMap) {
        if (!rootDir || !fs.existsSync(rootDir)) return;

        try {
            const entries = fs.readdirSync(rootDir, { withFileTypes: true });
            for (const e of entries) {
                if (e.isDirectory()) {
                    const fullPath = path.join(rootDir, e.name);
                    const skill = this.inspectSkillDirectory(fullPath, scope);
                    if (skill && skill.name) {
                        const key = skill.name.toLowerCase();
                        // Precedence: workspace > global > plugin
                        if (!outputMap.has(key) || scope === 'workspace') {
                            outputMap.set(key, skill);
                        }
                    }
                }
            }
        } catch {}
    }

    /**
     * Scans plugins directory for skills (<pluginDir>/skills/<skillName>).
     * @param {string} pluginsRoot
     * @param {Map<string, Object>} outputMap
     */
    _scanPluginsFolder(pluginsRoot, outputMap) {
        if (!pluginsRoot || !fs.existsSync(pluginsRoot)) return;

        try {
            const pluginDirs = fs.readdirSync(pluginsRoot, { withFileTypes: true });
            for (const p of pluginDirs) {
                if (p.isDirectory()) {
                    const pluginSkillsDir = path.join(pluginsRoot, p.name, 'skills');
                    if (fs.existsSync(pluginSkillsDir)) {
                        this._scanSkillsFolder(pluginSkillsDir, 'plugin', outputMap);
                    }
                }
            }
        } catch {}
    }

    /**
     * Discovers all available skills across workspace, global configs, and plugins.
     * @param {string} activeDir
     * @param {boolean} forceRefresh
     * @returns {Map<string, Object>}
     */
    discoverSkills(activeDir = null, forceRefresh = false) {
        const effectiveDir = path.resolve(activeDir || this.baseDir);
        const cacheEntry = this.skillsCache.get(effectiveDir);

        if (!forceRefresh && cacheEntry && (Date.now() - cacheEntry.timestamp < this.cacheTTL)) {
            return cacheEntry.skills;
        }

        const skillsMap = new Map();

        // 1. Scan Workspace Skills (Highest Precedence)
        const workspaceSkillDirs = [
            path.join(effectiveDir, 'skills'),
            path.join(effectiveDir, '.skills'),
            path.join(effectiveDir, '.gemini', 'skills')
        ];
        for (const wsDir of workspaceSkillDirs) {
            this._scanSkillsFolder(wsDir, 'workspace', skillsMap);
        }

        // Also check if bridge repository skills folder exists if activeDir is different
        const repoSkillsDir = path.join(__dirname, 'skills');
        if (path.resolve(repoSkillsDir) !== path.resolve(path.join(effectiveDir, 'skills'))) {
            this._scanSkillsFolder(repoSkillsDir, 'workspace', skillsMap);
        }

        // 2. Scan Global Antigravity / Gemini Skills
        for (const gDir of this.globalDirs) {
            this._scanSkillsFolder(gDir, 'global', skillsMap);
        }

        // 3. Scan Plugin Skills
        for (const pDir of this.pluginDirs) {
            this._scanPluginsFolder(pDir, skillsMap);
        }

        this.skillsCache.set(effectiveDir, {
            timestamp: Date.now(),
            skills: skillsMap
        });

        superLogger.writeEntry({
            level: 'DEBUG',
            category: 'SKILL',
            event: 'DISCOVERY_COMPLETE',
            data: { effectiveDir, skillCount: skillsMap.size }
        });

        return skillsMap;
    }

    /**
     * Lists all skills with structured summaries.
     * @param {string} activeDir
     * @returns {Array<Object>}
     */
    listSkills(activeDir = null) {
        const map = this.discoverSkills(activeDir);
        return Array.from(map.values()).map(s => ({
            name: s.name,
            dirName: s.dirName,
            scope: s.scope,
            description: s.description,
            version: s.version,
            author: s.author,
            path: s.path,
            hasScripts: s.hasScripts,
            scripts: s.scripts.map(sc => ({ name: sc.name, runner: sc.runner }))
        }));
    }

    /**
     * Retrieves a skill by name (fuzzy case-insensitive match).
     * @param {string} name
     * @param {string} activeDir
     * @returns {Object|null}
     */
    getSkill(name, activeDir = null) {
        if (!name) return null;
        const map = this.discoverSkills(activeDir);
        const query = name.trim().toLowerCase();

        // Exact match
        if (map.has(query)) return map.get(query);

        // Normalize dashes/underscores
        const norm = query.replace(/[_-]/g, '');
        for (const [k, v] of map.entries()) {
            if (k.replace(/[_-]/g, '') === norm) return v;
        }

        // Prefix match
        for (const [k, v] of map.entries()) {
            if (k.startsWith(query) || query.startsWith(k)) return v;
        }

        return null;
    }

    /**
     * Executes a skill's automated script safely without shell injection vulnerabilities.
     * Uses execFile with tokenized arguments rather than raw shell concatenation.
     * @param {string} skillName
     * @param {string|Array<string>} scriptArgs
     * @param {Object} options
     * @param {Function} callback
     */
    executeSkillScript(skillName, scriptArgs = '', options = {}, callback) {
        const activeDir = options.cwd || this.baseDir;
        const skill = this.getSkill(skillName, activeDir);

        if (!skill) {
            return callback({ exitCode: 1, stdout: '', stderr: `Skill '${skillName}' not found.` });
        }

        if (!skill.hasScripts || skill.scripts.length === 0) {
            return callback({
                exitCode: 1,
                stdout: '',
                stderr: `Skill '${skill.name}' does not contain executable scripts in scripts/ directory.`
            });
        }

        // Tokenize args safely
        let rawTokens = [];
        if (Array.isArray(scriptArgs)) {
            rawTokens = scriptArgs.map(String);
        } else if (typeof scriptArgs === 'string') {
            rawTokens = tokenizeArgs(scriptArgs);
        }

        // Determine which script to run
        let targetScript = null;
        let requestedScript = options.scriptName || null;

        // Check if --script=<name> is passed anywhere in args
        const cleanTokens = [];
        for (const token of rawTokens) {
            const scriptMatch = token.match(/^--script=(.*)$/i);
            if (scriptMatch) {
                if (!requestedScript) {
                    requestedScript = scriptMatch[1].replace(/^['"](.*)['"]$/, '$1').trim();
                }
            } else {
                cleanTokens.push(token);
            }
        }

        if (requestedScript) {
            targetScript = skill.scripts.find(s => s.name.toLowerCase() === requestedScript.toLowerCase());
        }

        if (!targetScript) {
            // Default preference: benchmark > run > index > scan > verify > first script
            const priorityNames = ['benchmark.js', 'run.js', 'index.js', 'scan.js', 'verify.js', 'verify-syntax.js'];
            for (const p of priorityNames) {
                targetScript = skill.scripts.find(s => s.name.toLowerCase() === p);
                if (targetScript) break;
            }
        }

        if (!targetScript) {
            targetScript = skill.scripts[0];
        }

        const startTime = Date.now();
        const timeout = options.timeout || this.defaultTimeoutMs;
        const runner = targetScript.runner;

        let binary = '';
        let fullArgs = [];

        if (runner === 'node') {
            binary = process.execPath;
            fullArgs = [targetScript.path].concat(cleanTokens);
        } else if (runner === 'python') {
            binary = process.platform === 'win32' ? (process.env.PYTHON || 'python.exe') : 'python3';
            fullArgs = [targetScript.path].concat(cleanTokens);
        } else if (runner === 'powershell') {
            binary = 'powershell.exe';
            fullArgs = ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', targetScript.path].concat(cleanTokens);
        } else if (runner === 'bash') {
            if (process.platform === 'win32') {
                const gitBash = path.join(process.env.ProgramFiles || 'C:\\Program Files', 'Git', 'bin', 'bash.exe');
                if (fs.existsSync(gitBash)) {
                    binary = gitBash;
                } else {
                    binary = 'bash.exe';
                }
            } else {
                binary = 'bash';
            }
            fullArgs = [targetScript.path].concat(cleanTokens);
        } else if (runner === 'cmd') {
            binary = 'cmd.exe';
            fullArgs = ['/c', targetScript.path].concat(cleanTokens);
        } else {
            binary = targetScript.path;
            fullArgs = cleanTokens;
        }

        superLogger.writeEntry({
            level: 'INFO',
            category: 'SKILL',
            event: 'SCRIPT_EXEC_START',
            data: { skill: skill.name, script: targetScript.name, binary, args: fullArgs, cwd: activeDir }
        });

        const execOptions = {
            cwd: activeDir,
            timeout,
            env: Object.assign({}, process.env, options.env || {}),
            maxBuffer: 20 * 1024 * 1024,
            windowsHide: true
        };

        execFile(binary, fullArgs, execOptions, (error, stdout, stderr) => {
            const durationMs = Date.now() - startTime;
            const exitCode = error ? (typeof error.code === 'number' ? error.code : 1) : 0;
            const resStdout = stdout ? stdout.toString() : '';
            const resStderr = stderr ? stderr.toString() : (error ? error.message : '');

            superLogger.writeEntry({
                level: exitCode === 0 ? 'INFO' : 'ERROR',
                category: 'SKILL',
                event: 'SCRIPT_EXEC_DONE',
                data: {
                    skill: skill.name,
                    script: targetScript.name,
                    exitCode,
                    durationMs,
                    outLen: resStdout.length,
                    errLen: resStderr.length
                }
            });

            callback({
                exitCode,
                stdout: resStdout,
                stderr: resStderr,
                durationMs,
                script: targetScript.name,
                skill: skill.name
            });
        });
    }

    /**
     * Builds an enriched prompt injecting the skill's instructions into an agent persona.
     * @param {string} baseRole
     * @param {string} skillName
     * @param {string} task
     * @param {string} activeDir
     * @param {string} projectName
     * @returns {{ prompt: string, skill: Object }|null}
     */
    buildSkillAgentPrompt(baseRole, skillName, task = '', activeDir = null, projectName = 'ActiveProject') {
        const skill = this.getSkill(skillName, activeDir);
        if (!skill) return null;

        const roleHeader = `[A2G SPECIALIZED WORKER: ROLE: ${(baseRole || 'worker').toUpperCase()} | SKILL: ${skill.name.toUpperCase()}]`;
        const skillDirective = `
${roleHeader}
Skill Description: ${skill.description}
Skill Source: ${skill.scope.toUpperCase()} (${skill.path})
Project Context: '${projectName}' (${activeDir || this.baseDir})

MANDATORY SKILL OPERATIONAL INSTRUCTIONS:
${skill.body}

TASK OBJECTIVE:
${task || 'Execute duties adhering strictly to the above skill instructions.'}

OUTPUT FORMAT LAW:
Output clean Markdown only. Strictly FORBIDDEN to output decorative divider banners (no '====', no '----'), no icons or emoji clutter.
`;
        return { prompt: skillDirective.trim(), skill };
    }

    /**
     * Executes a skill either via direct script runner or creates a prompt directive for worker execution.
     * @param {string} skillName
     * @param {string} taskOrArgs
     * @param {Object} options
     * @param {Function} callback
     */
    runSkill(skillName, taskOrArgs = '', options = {}, callback) {
        const activeDir = options.cwd || this.baseDir;
        const skill = this.getSkill(skillName, activeDir);

        if (!skill) {
            return callback({ exitCode: 1, stdout: '', stderr: `Skill '${skillName}' not found.` });
        }

        // If skill has executable scripts and mode is script or default
        if (skill.hasScripts && options.preferPrompt !== true) {
            return this.executeSkillScript(skillName, taskOrArgs, options, (res) => {
                let enrichedStdout = res.stdout;
                if (!enrichedStdout && res.exitCode === 0) {
                    enrichedStdout = `[A2G SKILL EXECUTION: ${skill.name}]\nScript executed successfully.`;
                }
                callback({
                    exitCode: res.exitCode,
                    stdout: enrichedStdout,
                    stderr: res.stderr,
                    skill: skill.name,
                    mode: 'script'
                });
            });
        }

        // Otherwise return the compiled skill directive ready for execution
        const enriched = this.buildSkillAgentPrompt(options.role || 'worker', skillName, taskOrArgs, activeDir);
        return callback({
            exitCode: 0,
            stdout: enriched.prompt,
            stderr: '',
            skill: skill.name,
            mode: 'prompt_directive'
        });
    }

    /**
     * Invalidate cached skills for a specific directory or all.
     * @param {string|null} dir
     */
    invalidateCache(dir = null) {
        if (dir) {
            this.skillsCache.delete(path.resolve(dir));
        } else {
            this.skillsCache.clear();
        }
    }
}

const skillManager = new SkillManager();

module.exports = {
    SkillManager,
    skillManager,
    tokenizeArgs
};
