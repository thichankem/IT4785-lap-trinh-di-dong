/**
 * @file run-all.js
 * @description Master automated test runner for A2G Gemini Bridge.
 */

'use strict';

const runProtocolTests = require('./protocol.test');
const runSubagentsTests = require('./subagents.test');
const runExecutorTests = require('./executor.test');
const runGatekeeperTests = require('./gatekeeper.test');
const runApiTests = require('./api.test');

async function main() {
    console.log('[A2G TEST SUITE: STARTING VERIFICATION]');

    const results = [];

    async function executeSuite(name, fn) {
        process.stdout.write(`- Suite: ${name} ... `);
        try {
            await fn();
            results.push({ name, status: 'PASSED' });
        } catch (err) {
            console.error(`\nSuite [${name}] failed:`, err.message);
            results.push({ name, status: 'FAILED', error: err.message });
        }
    }

    await executeSuite('Protocol & Algorithmic Directives', runProtocolTests);
    await executeSuite('Sub-Agents Registry & Personas', runSubagentsTests);
    await executeSuite('Command Sanitization & Parsing', runExecutorTests);
    await executeSuite('Zero-Hallucination Gatekeeper', runGatekeeperTests);
    await executeSuite('HTTP & WebSocket Server Integration', runApiTests);

    console.log('\n[A2G TEST SUMMARY]');
    for (const r of results) {
        const flag = r.status === 'PASSED' ? 'PASS' : 'FAIL';
        console.log(`[${flag}] ${r.name}`);
    }

    const hasFailure = results.some(r => r.status === 'FAILED');
    if (hasFailure) {
        console.error('\nTest execution completed with failures.');
        process.exit(1);
    } else {
        console.log('\nAll test suites passed cleanly with 100% success rate.');
        process.exit(0);
    }
}

main();
