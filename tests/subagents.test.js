/**
 * @file subagents.test.js
 * @description Unit tests for sub-agent registry, state management, and role-based persona generation.
 */

'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const subagents = require('../server');
const { config } = require('../server');

function runSubagentsTests() {
    console.log('Testing: Sub-Agents Registry & Persona Generator');

    const testProj = 'unit-test-project-' + Date.now();

    // 1. Register a sub-agent
    const coder = subagents.registerSubAgent(testProj, {
        id: 'coder',
        role: 'coder',
        title: 'Senior Software Engineer',
        conversationId: '11111111-2222-3333-4444-555555555555',
        model: 'flash',
        status: 'idle'
    });

    assert.strictEqual(coder.role, 'coder', 'Registered role should be coder');
    assert.strictEqual(coder.conversationId, '11111111-2222-3333-4444-555555555555');

    // 2. Query sub-agent
    const retrieved = subagents.getSubAgent(testProj, 'coder');
    assert.ok(retrieved, 'Should retrieve sub-agent by role');
    assert.strictEqual(retrieved.title, 'Senior Software Engineer');

    // 3. Update status
    subagents.updateSubAgentStatus(testProj, 'coder', 'running');
    const running = subagents.getSubAgent(testProj, 'coder');
    assert.strictEqual(running.status, 'running', 'Status should be updated to running');

    // 4. List sub-agents
    const all = subagents.listSubAgents(testProj);
    assert.strictEqual(all.length, 1, 'Project should have exactly 1 agent');

    // 5. Remove sub-agent
    const removed = subagents.removeSubAgent(testProj, 'coder');
    assert.strictEqual(removed, true, 'Remove sub-agent should return true');
    assert.strictEqual(subagents.getSubAgent(testProj, 'coder'), null, 'Agent should no longer exist');

    // 6. Test Persona Generation & Role Boundaries
    const testerPrompt = subagents.getRolePrompt('tester', 'DemoProject', '/path/demo');
    assert.ok(testerPrompt.includes('ROLE: TESTER'), 'Prompt identifies Tester role');
    assert.ok(testerPrompt.includes('100% Algorithm-Blind'), 'Tester is 100% blind to internal algorithms');
    assert.ok(testerPrompt.includes('Strictly forbidden from inspecting source code'), 'Tester strictly prohibited from opening source code');
    assert.ok(testerPrompt.includes('Throughput') && testerPrompt.includes('p99'), 'Tester persona demands empirical benchmarks');

    const coderPrompt = subagents.getRolePrompt('coder', 'DemoProject', '/path/demo');
    assert.ok(coderPrompt.includes('ROLE: CODER'), 'Prompt identifies Coder role');
    assert.ok(coderPrompt.includes('Forbidden to self-approve'), 'Coder prohibited from self-verifying');
    assert.ok(coderPrompt.includes('Big-O Time/Space'), 'Coder persona mandates Big-O optimization');

    const writerPrompt = subagents.getRolePrompt('writer', 'DemoProject', '/path/demo');
    assert.ok(writerPrompt.includes('ROLE: WRITER'), 'Prompt identifies Writer role');
    assert.ok(writerPrompt.includes('Forbidden to modify source logic'), 'Writer prohibited from touching logic code');

    const securityPrompt = subagents.getRolePrompt('security', 'DemoProject', '/path/demo');
    assert.ok(securityPrompt.includes('ROLE: SECURITY'), 'Prompt identifies Security role');
    assert.ok(securityPrompt.includes('Forbidden to execute destructive payloads'), 'Security prohibited from reckless code modification');

    const devopsPrompt = subagents.getRolePrompt('devops', 'DemoProject', '/path/demo');
    assert.ok(devopsPrompt.includes('ROLE: DEVOPS'), 'Prompt identifies DevOps role');
    assert.ok(devopsPrompt.includes('Forbidden to alter business logic'), 'DevOps prohibited from altering business logic');

    console.log('  [PASS] All 6 Sub-Agent registry & persona boundary tests passed.\n');
    return true;
}

if (require.main === module) {
    try {
        runSubagentsTests();
    } catch (err) {
        console.error('  [FAIL] Subagents test failed:', err.message);
        process.exit(1);
    }
}

module.exports = runSubagentsTests;
