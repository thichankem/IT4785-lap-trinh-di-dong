/**
 * @file boost.test.js
 * @description Performance benchmarks and boost engine optimizations test suite.
 */

'use strict';

const assert = require('assert');
const path = require('path');
const { surveyProjectContext, contextCache } = require('../server');
const { skillManager } = require('../skill-manager');

async function runBoostTests() {
    console.log('Testing: A2G Boost Engine & High-Performance Optimizations');

    const testDir = path.resolve('.');

    // 1. Context Cache Performance Test
    contextCache.clear();
    const t0 = process.hrtime();
    const survey1 = surveyProjectContext(testDir, true); // cold run
    const diffCold = process.hrtime(t0);
    const coldMs = diffCold[0] * 1000 + diffCold[1] / 1e6;

    const t1 = process.hrtime();
    const survey2 = surveyProjectContext(testDir, false); // warm cached run
    const diffWarm = process.hrtime(t1);
    const warmMs = diffWarm[0] * 1000 + diffWarm[1] / 1e6;

    assert.strictEqual(survey1, survey2, 'Cached survey must match cold survey identically');
    assert.ok(warmMs < 5.0, `Warm cached survey should complete in < 5ms (measured: ${warmMs.toFixed(3)}ms)`);
    assert.ok(contextCache.has(testDir), 'Context cache must contain active dir');

    // 2. Git & Ecosystem Telemetry Verification
    assert.ok(survey1.includes('Runtime Environment & Git') || survey1.includes('Total Surveyed Files:'));
    assert.ok(survey1.includes('Available Antigravity Skills'));
    assert.ok(survey1.includes('a2g-speed-benchmark'));

    // 3. Empirical Benchmark on Skill Listing Throughput
    const iterations = 500;
    const startBench = Date.now();
    for (let i = 0; i < iterations; i++) {
        skillManager.listSkills(testDir);
    }
    const elapsedSec = (Date.now() - startBench) / 1000;
    const opsPerSec = Math.round(iterations / (elapsedSec || 0.001));

    assert.ok(opsPerSec > 200, `Skill list cached throughput should exceed 200 ops/sec (measured: ${opsPerSec} ops/sec)`);

    // 4. /boost and agentapi boost Command Execution
    const { executeCommand, handleOrchestratorAction } = require('../server');

    const boostRes = await new Promise(resolve => executeCommand('/boost', resolve));
    assert.strictEqual(boostRes.exitCode, 0, '/boost should return exitCode 0');
    assert.ok(boostRes.stdout.includes('[A2G BOOST ENGINE: TURBO ACCELERATED]'));
    assert.ok(boostRes.stdout.includes('Status: ONLINE & FULLY OPTIMIZED'));
    assert.ok(boostRes.stdout.includes('Micro-Benchmark:'));

    const agentapiBoostRes = await new Promise(resolve => executeCommand('agentapi boost', resolve));
    assert.strictEqual(agentapiBoostRes.exitCode, 0, 'agentapi boost should return exitCode 0');
    assert.ok(agentapiBoostRes.stdout.includes('[A2G BOOST ENGINE: TURBO ACCELERATED]'));

    // 5. /boost clear Cache Invalidation
    const clearRes = await new Promise(resolve => executeCommand('/boost clear', resolve));
    assert.strictEqual(clearRes.exitCode, 0);
    assert.ok(clearRes.stdout.includes('[A2G BOOST ENGINE: CACHE CLEARED & RE-PRIMED]'));
    assert.ok(contextCache.size > 0, 'Context cache should be re-primed immediately');

    // 6. /boost benchmark Empirical SLA Check
    const benchRes = await new Promise(resolve => executeCommand('/boost benchmark', resolve));
    assert.strictEqual(benchRes.exitCode, 0);
    assert.ok(benchRes.stdout.includes('[A2G EMPIRICAL BENCHMARK REPORT]'));

    // 7. Orchestrator Action for Boost
    const orchBoostRes = await new Promise(resolve => handleOrchestratorAction({ action: 'boost' }, resolve));
    assert.strictEqual(orchBoostRes.exitCode, 0);
    assert.ok(orchBoostRes.stdout.includes('[A2G BOOST ENGINE: TURBO ACCELERATED]'));

    console.log(`  [BOOST METRICS] Cold Survey: ${coldMs.toFixed(2)}ms | Warm Survey: ${warmMs.toFixed(3)}ms | Skills Cache Throughput: ${opsPerSec} ops/sec`);
    console.log('  [PASS] All 7 Boost Engine, Micro-Benchmarks & CLI suites passed cleanly.\n');
    return true;
}

if (require.main === module) {
    runBoostTests().catch(err => {
        console.error('  [FAIL] Boost test failed:', err);
        process.exit(1);
    });
}

module.exports = runBoostTests;
