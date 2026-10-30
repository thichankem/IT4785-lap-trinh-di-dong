/**
 * @file executor.test.js
 * @description Unit tests for command parser and sanitizer in executor module.
 */

'use strict';

const assert = require('assert');
const {
    sanitizeCommand,
    isValidUUID,
    parseSpawnAgentCommand,
    parseAgentapiSendMessage
} = require('../server');

function runExecutorTests() {
    console.log('Testing: Command Sanitization & Argument Parsing');

    // 1. Sanitize Command
    const rawFenced = "```bash\nagentapi get-context\n```";
    assert.strictEqual(sanitizeCommand(rawFenced), 'agentapi get-context', 'Should strip bash code fences');

    const rawPromptPrefix = "> agentapi list-agents";
    assert.strictEqual(sanitizeCommand(rawPromptPrefix), 'agentapi list-agents', 'Should strip prompt prefix >');

    const rawDollarPrefix = "$ echo 'hello'";
    assert.strictEqual(sanitizeCommand(rawDollarPrefix), "echo 'hello'", 'Should strip $ prompt prefix');

    // 2. Validate UUID
    assert.strictEqual(isValidUUID('69194170-34d2-45ba-b544-6d108badeda8'), true, 'Valid UUID should return true');
    assert.strictEqual(isValidUUID('invalid-uuid-string'), false, 'Invalid UUID should return false');
    assert.strictEqual(isValidUUID(''), false, 'Empty string should return false');

    // 3. Parse Spawn Agent Command
    const spawnCmd1 = 'agentapi spawn-agent --role="tester" --title="End-User QA" --model="flash" "Execute verification"';
    const parsedSpawn1 = parseSpawnAgentCommand(spawnCmd1);
    assert.ok(parsedSpawn1, 'Should parse spawn command');
    assert.strictEqual(parsedSpawn1.role, 'tester');
    assert.strictEqual(parsedSpawn1.title, 'End-User QA');
    assert.strictEqual(parsedSpawn1.model, 'flash');
    assert.strictEqual(parsedSpawn1.prompt, 'Execute verification');

    const spawnCmd2 = 'agentapi spawn-agent coder "Implement algorithm"';
    const parsedSpawn2 = parseSpawnAgentCommand(spawnCmd2);
    assert.ok(parsedSpawn2, 'Should parse positional spawn command');
    assert.strictEqual(parsedSpawn2.role, 'coder');
    assert.strictEqual(parsedSpawn2.prompt, 'Implement algorithm');

    // 4. Parse Send Message Command
    const sendCmd1 = 'agentapi send-message "tester" "Task: Verify through raw terminal logs"';
    const parsedSend1 = parseAgentapiSendMessage(sendCmd1);
    assert.ok(parsedSend1, 'Should parse send-message command');
    assert.strictEqual(parsedSend1.recipientId, 'tester');
    assert.strictEqual(parsedSend1.content, 'Task: Verify through raw terminal logs');

    const sendCmd2 = 'agentapi send-message --title="Review Request" "69194170-34d2-45ba-b544-6d108badeda8" "Audit report ready"';
    const parsedSend2 = parseAgentapiSendMessage(sendCmd2);
    assert.ok(parsedSend2, 'Should parse send-message with title flag and UUID');
    assert.strictEqual(parsedSend2.title, 'Review Request');
    assert.strictEqual(parsedSend2.recipientId, '69194170-34d2-45ba-b544-6d108badeda8');
    assert.strictEqual(parsedSend2.content, 'Audit report ready');

    console.log('  [PASS] All 4 Command Sanitization & Argument Parsing tests passed.\n');
    return true;
}

if (require.main === module) {
    try {
        runExecutorTests();
    } catch (err) {
        console.error('  [FAIL] Executor test failed:', err.message);
        process.exit(1);
    }
}

module.exports = runExecutorTests;
