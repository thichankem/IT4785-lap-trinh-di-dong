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
const runComprehensiveTests = require('./comprehensive-system.test');
const runSuperLoggerTests = require('./super-logger.test');
const runSkillsTests = require('./skills.test');
const runBoostTests = require('./boost.test');
const runTrieTests = require('./trie.test');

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
    await executeSuite('End-to-End System, Chaos & Empirical Benchmarks', runComprehensiveTests);
    await executeSuite('Super Logger & Diagnostics Engine', runSuperLoggerTests);
    await executeSuite('Skill Discovery, Parsing & Execution Engine', runSkillsTests);
    await executeSuite('Boost Engine & High-Performance Optimizations', runBoostTests);
    await executeSuite('Trie Data Structure & Flat Buffer', runTrieTests);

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
