/**
 * @file skills.test.js
 * @description Comprehensive unit & integration tests for A2G Skill Execution Engine.
 */

'use strict';

const assert = require('assert');
const path = require('path');
const http = require('http');
const { WebSocket } = require('ws');
const { skillManager, tokenizeArgs } = require('../skill-manager');
const {
    createHttpServer,
    attachWebSocketServer,
    executeCommand,
    getRolePrompt,
    handleOrchestratorAction,
    parseSpawnAgentCommand,
    parseRunSkillCommand,
    parseGetSkillCommand
} = require('../server');

function makeRequest(port, path, method = 'GET', body = null) {
    return new Promise((resolve, reject) => {
        const payload = body ? JSON.stringify(body) : null;
        const options = {
            hostname: '127.0.0.1',
            port,
            path,
            method,
            headers: {}
        };
        if (payload) {
            options.headers['Content-Type'] = 'application/json';
            options.headers['Content-Length'] = Buffer.byteLength(payload);
        }

        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    resolve({ statusCode: res.statusCode, body: JSON.parse(data) });
                } catch {
                    resolve({ statusCode: res.statusCode, body: data });
                }
            });
        });

        req.on('error', reject);
        if (payload) req.write(payload);
        req.end();
    });
}

async function runSkillsTests() {
    console.log('Testing: A2G Skill Discovery, Parsing & Execution Engine');

    const workspaceDir = path.resolve('.');

    // 1. Skill Discovery
    const skillsList = skillManager.listSkills(workspaceDir);
    assert.ok(skillsList.length >= 3, `Should discover at least 3 skills (found ${skillsList.length})`);
    
    const benchmarkSkill = skillManager.getSkill('a2g-speed-benchmark', workspaceDir);
    assert.ok(benchmarkSkill, 'Should discover a2g-speed-benchmark skill');
    assert.strictEqual(benchmarkSkill.scope, 'workspace');
    assert.strictEqual(benchmarkSkill.hasScripts, true, 'a2g-speed-benchmark should have scripts');
    assert.ok(benchmarkSkill.scripts.some(s => s.name === 'benchmark.js'), 'Should include benchmark.js script');

    const testerSkill = skillManager.getSkill('a2g-blind-tester', workspaceDir);
    assert.ok(testerSkill, 'Should discover a2g-blind-tester skill');

    const secSkill = skillManager.getSkill('a2g-security-scanner', workspaceDir);
    assert.ok(secSkill, 'Should discover a2g-security-scanner skill');

    const coderSkill = skillManager.getSkill('a2g-deep-coder', workspaceDir);
    assert.ok(coderSkill, 'Should discover a2g-deep-coder skill');

    // 2. Frontmatter Parsing Integrity
    const sampleYaml = `---
name: test-skill
description: >
  A test skill with folded
  multi-line description.
version: 2.1.0
author: Tester
---
# Main Content
Here is the body.`;

    const parsed = skillManager.parseFrontmatter(sampleYaml);
    assert.strictEqual(parsed.frontmatter.name, 'test-skill');
    assert.ok(parsed.frontmatter.description.includes('A test skill with folded'));
    assert.strictEqual(parsed.frontmatter.version, '2.1.0');
    assert.ok(parsed.body.includes('# Main Content'));

    // 3. Command Parsers
    const runCmd = 'agentapi run-skill "a2g-speed-benchmark" "--iterations=50"';
    const parsedRun = parseRunSkillCommand(runCmd);
    assert.ok(parsedRun, 'Should parse run-skill command');
    assert.strictEqual(parsedRun.skill, 'a2g-speed-benchmark');
    assert.strictEqual(parsedRun.args, '--iterations=50');

    const getCmd = 'agentapi get-skill "a2g-blind-tester"';
    const parsedGet = parseGetSkillCommand(getCmd);
    assert.strictEqual(parsedGet, 'a2g-blind-tester');

    const spawnWithSkill = 'agentapi spawn-agent --role="coder" --skill="a2g-deep-coder" "Implement AVL Tree"';
    const parsedSpawn = parseSpawnAgentCommand(spawnWithSkill);
    assert.ok(parsedSpawn, 'Should parse spawn-agent with --skill flag');
    assert.strictEqual(parsedSpawn.role, 'coder');
    assert.strictEqual(parsedSpawn.skill, 'a2g-deep-coder');
    assert.strictEqual(parsedSpawn.prompt, 'Implement AVL Tree');

    // 4. Direct Script Execution via SkillManager
    const scriptExecRes = await new Promise((resolve) => {
        skillManager.executeSkillScript('a2g-speed-benchmark', '--iterations=10', { cwd: workspaceDir }, resolve);
    });
    assert.strictEqual(scriptExecRes.exitCode, 0, 'benchmark.js should exit with code 0');
    assert.ok(scriptExecRes.stdout.includes('[A2G EMPIRICAL BENCHMARK REPORT]'), 'Should contain benchmark report header');
    assert.ok(scriptExecRes.stdout.includes('[A2G BLIND TEST: PASSED]'), 'Should contain pass verdict');

    // 5. Prompt Directive Mode (when running a prompt-only skill)
    const promptExecRes = await new Promise((resolve) => {
        skillManager.runSkill('a2g-blind-tester', 'Verify deployment', { cwd: workspaceDir }, resolve);
    });
    assert.strictEqual(promptExecRes.exitCode, 0);
    assert.strictEqual(promptExecRes.mode, 'prompt_directive');
    assert.ok(promptExecRes.stdout.includes('ROLE: WORKER | SKILL: A2G-BLIND-TESTER'));
    assert.ok(promptExecRes.stdout.includes('Verify deployment'));

    // 6. CLI Execution via executeCommand
    const cliListRes = await new Promise((resolve) => {
        executeCommand('agentapi list-skills', resolve);
    });
    assert.strictEqual(cliListRes.exitCode, 0);
    assert.ok(cliListRes.stdout.includes('[A2G SKILLS MANIFEST'), 'Manifest header present');
    assert.ok(cliListRes.stdout.includes('a2g-speed-benchmark'));

    const cliGetRes = await new Promise((resolve) => {
        executeCommand('agentapi get-skill a2g-security-scanner', resolve);
    });
    assert.strictEqual(cliGetRes.exitCode, 0);
    assert.ok(cliGetRes.stdout.includes('[A2G SKILL SPECIFICATION: A2G-SECURITY-SCANNER]'));

    const cliRunRes = await new Promise((resolve) => {
        executeCommand('agentapi run-skill a2g-speed-benchmark --iterations=10', resolve);
    });
    assert.strictEqual(cliRunRes.exitCode, 0);
    assert.ok(cliRunRes.stdout.includes('[A2G EMPIRICAL BENCHMARK REPORT]'));

    // 7. HTTP Endpoints & WebSocket Server Integration
    const server = createHttpServer();
    const wss = attachWebSocketServer(server);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const testPort = server.address().port;

    try {
        // GET /api/skills
        const httpList = await makeRequest(testPort, '/api/skills');
        assert.strictEqual(httpList.statusCode, 200);
        assert.strictEqual(httpList.body.status, 'ok');
        assert.ok(httpList.body.count >= 3);

        // Filter /api/skills?scope=workspace
        const httpFiltered = await makeRequest(testPort, '/api/skills?scope=workspace');
        assert.strictEqual(httpFiltered.statusCode, 200);
        assert.ok(httpFiltered.body.skills.every(s => s.scope === 'workspace'));

        // GET /api/skills/get?name=a2g-speed-benchmark
        const httpDetail = await makeRequest(testPort, '/api/skills/get?name=a2g-speed-benchmark');
        assert.strictEqual(httpDetail.statusCode, 200);
        assert.strictEqual(httpDetail.body.skill.name, 'a2g-speed-benchmark');

        // POST /api/skills/run
        const httpRun = await makeRequest(testPort, '/api/skills/run', 'POST', {
            skill: 'a2g-speed-benchmark',
            args: '--iterations=15'
        });
        assert.strictEqual(httpRun.statusCode, 200);
        assert.strictEqual(httpRun.body.exitCode, 0);
        assert.ok(httpRun.body.stdout.includes('[A2G EMPIRICAL BENCHMARK REPORT]'));

        // GET /api/boost/status
        const httpBoost = await makeRequest(testPort, '/api/boost/status');
        assert.strictEqual(httpBoost.statusCode, 200);
        assert.strictEqual(httpBoost.body.boost, true);
        assert.ok(httpBoost.body.totalSkills >= 3);

        // POST /api/boost/clear-cache
        const httpClear = await makeRequest(testPort, '/api/boost/clear-cache', 'POST');
        assert.strictEqual(httpClear.statusCode, 200);
        assert.strictEqual(httpClear.body.cleared, true);

        // WebSocket LIST_SKILLS & RUN_SKILL
        const ws = new WebSocket(`ws://127.0.0.1:${testPort}`);
        const wsResults = await new Promise((resolve, reject) => {
            const timeout = setTimeout(() => reject(new Error('WS timeout')), 4000);
            const received = {};
            ws.on('open', () => {
                ws.send(JSON.stringify({ type: 'LIST_SKILLS' }));
            });
            ws.on('message', (msg) => {
                try {
                    const data = JSON.parse(msg.toString());
                    if (data.type === 'SKILLS_LIST') {
                        received.list = data;
                        ws.send(JSON.stringify({ type: 'RUN_SKILL', skill: 'a2g-speed-benchmark', args: '--iterations=10', reqId: 'ws-run-1' }));
                    } else if (data.type === 'SKILL_RESULT' && data.reqId === 'ws-run-1') {
                        received.run = data;
                        clearTimeout(timeout);
                        resolve(received);
                    }
                } catch (e) {
                    reject(e);
                }
            });
            ws.on('error', reject);
        });

        assert.ok(wsResults.list && wsResults.list.skills.length >= 3, 'WebSocket should return SKILLS_LIST');
        assert.ok(wsResults.run && wsResults.run.exitCode === 0, 'WebSocket should return SKILL_RESULT with exitCode 0');
        ws.close();

        // 8. Chaos & Adversarial Scenarios
        // Empty / Null skill name
        const nonExistent = await makeRequest(testPort, '/api/skills/get?name=non-existent-skill-xyz');
        assert.strictEqual(nonExistent.statusCode, 404);

        const emptyRun = await makeRequest(testPort, '/api/skills/run', 'POST', {});
        assert.strictEqual(emptyRun.statusCode, 400);

        const invalidFrontmatter = skillManager.parseFrontmatter('Invalid format without fences');
        assert.deepStrictEqual(invalidFrontmatter.frontmatter, {});
        assert.strictEqual(invalidFrontmatter.body, 'Invalid format without fences');

        // 9. Command Injection Immunity Test
        const injectionRes = await new Promise((resolve) => {
            skillManager.executeSkillScript('a2g-speed-benchmark', '& whoami', { cwd: workspaceDir }, resolve);
        });
        assert.strictEqual(injectionRes.exitCode, 0);
        assert.ok(!injectionRes.stdout.includes('\\admin') && !injectionRes.stdout.includes('desktop-'), 'Secondary shell commands must NOT execute');
        assert.ok(injectionRes.stdout.includes('[A2G EMPIRICAL BENCHMARK REPORT]'));

        // 10. Flexible --script Flag Anywhere in Arguments
        const scriptFlagRes = await new Promise((resolve) => {
            skillManager.executeSkillScript('a2g-speed-benchmark', '--iterations=15 --script=benchmark.js', { cwd: workspaceDir }, resolve);
        });
        assert.strictEqual(scriptFlagRes.exitCode, 0);
        assert.strictEqual(scriptFlagRes.script, 'benchmark.js');

        // 11. UTF-8 BOM, Comments, and Array Frontmatter Parsing
        const bomYaml = `\uFEFF---
# Leading comment
name: advanced-skill
tags:
  - web
  - benchmark
  - security
version: 3.0.0
# Trailing comment
---
Operational directives here.`;
        const parsedBom = skillManager.parseFrontmatter(bomYaml);
        assert.strictEqual(parsedBom.frontmatter.name, 'advanced-skill');
        assert.strictEqual(parsedBom.frontmatter.version, '3.0.0');
        assert.ok(Array.isArray(parsedBom.frontmatter.tags));
        assert.deepStrictEqual(parsedBom.frontmatter.tags, ['web', 'benchmark', 'security']);
        assert.ok(parsedBom.body.includes('Operational directives here.'));

        // 12. Sub-Agent Role Prompt & Skill Directives Combination
        const combinedPrompt = getRolePrompt('coder', 'A2G Test Project', workspaceDir, 'Implement red-black tree', 'a2g-deep-coder');
        assert.ok(combinedPrompt.includes('[A2G SUB-AGENT: ROLE: CODER / SOFTWARE ENGINEER]'), 'Must include role boundaries');
        assert.ok(combinedPrompt.includes('[A2G SPECIALIZED WORKER: ROLE: CODER | SKILL: A2G-DEEP-CODER]'), 'Must include skill directives');
        assert.ok(combinedPrompt.includes('Implement red-black tree'), 'Must include user task');

        // 13. Slash Commands Support (/skills, /run-skill)
        const slashSkillsRes = await new Promise((resolve) => {
            executeCommand('/skills', resolve);
        });
        assert.strictEqual(slashSkillsRes.exitCode, 0);
        assert.ok(slashSkillsRes.stdout.includes('[A2G SKILLS MANIFEST'));

        const slashRunRes = await new Promise((resolve) => {
            executeCommand('/run-skill a2g-speed-benchmark --iterations=5', resolve);
        });
        assert.strictEqual(slashRunRes.exitCode, 0);
        assert.ok(slashRunRes.stdout.includes('[A2G EMPIRICAL BENCHMARK REPORT]'));

        // 14. Orchestrator Action with Skill Binding
        const orchSpawnRes = await new Promise((resolve) => {
            handleOrchestratorAction({ action: 'spawn_agent', role: 'coder', skill: 'a2g-deep-coder', task: 'Implement Trie' }, resolve);
        });
        assert.strictEqual(orchSpawnRes.exitCode, 0);
        assert.ok(orchSpawnRes.stdout.includes('Sub-Agent [coder] spawned successfully'));
        assert.ok(orchSpawnRes.stdout.includes('Skill: a2g-deep-coder'));

    } finally {
        await new Promise((resolve) => {
            wss.close(() => server.close(resolve));
        });
    }

    console.log('  [PASS] All 14 Skill Discovery, Parsing, Execution & Security suites passed cleanly.\n');
    return true;
}

if (require.main === module) {
    runSkillsTests().catch(err => {
        console.error('  [FAIL] Skills test failed:', err);
        process.exit(1);
    });
}

module.exports = runSkillsTests;
