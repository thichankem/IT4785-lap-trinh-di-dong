/**
 * @file gatekeeper.test.js
 * @description Verifies Zero-Hallucination Gatekeeper rules and empirical evidence criteria.
 */

'use strict';

const assert = require('assert');

/**
 * Gatekeeper evaluation engine representing the Brain's audit criteria.
 * @param {string} reportText - Sub-agent report
 * @returns {{ approved: boolean, reason: string }}
 */
function evaluateReportGatekeeper(reportText) {
    if (!reportText || typeof reportText !== 'string') {
        return { approved: false, reason: 'Report is empty or null' };
    }

    const hasRawLogs = /RAW\s+STDOUT|RAW\s+EXECUTION|RAW\s+TRANSCRIPT/i.test(reportText);
    const hasExitCode = /Exit\s*Code/i.test(reportText);
    const hasArtifactCheck = /bytes|PHYSICAL\s+ARTIFACT/i.test(reportText);
    const hasChaos = /CHAOS|adversarial|fuzzing/i.test(reportText);
    const hasBenchmark = /BENCHMARK|Throughput|p50|p95|p99/i.test(reportText);
    const isPassed = /\[A2G BLIND TEST:\s*PASSED\]/i.test(reportText);

    if (!hasRawLogs) {
        return { approved: false, reason: 'Hallucination alert: Report lacks raw terminal stdout/stderr logs' };
    }
    if (!hasExitCode) {
        return { approved: false, reason: 'Hallucination alert: Report lacks process Exit Code check' };
    }
    if (!hasArtifactCheck) {
        return { approved: false, reason: 'Hallucination alert: Report lacks Physical Artifact Audit (file bytes check)' };
    }
    if (!hasChaos) {
        return { approved: false, reason: 'Report lacks 3-tier adversarial chaos testing' };
    }
    if (!hasBenchmark) {
        return { approved: false, reason: 'Report lacks empirical benchmark measurements' };
    }
    if (!isPassed) {
        return { approved: false, reason: 'Tester did not issue [A2G BLIND TEST: PASSED] verdict' };
    }

    return { approved: true, reason: 'Verified 100% empirical evidence and SLA compliance' };
}

function runGatekeeperTests() {
    console.log('Testing: Zero-Hallucination Gatekeeper & SLA Verification');

    // Case 1: Purely verbal hallucinated report (no raw terminal execution)
    const verbalReport = `
    I ran the application and it works perfectly! Everything was successful and smooth.
    I rate this 10/10. Ready for production!
    [A2G BLIND TEST: PASSED]
    `;
    const res1 = evaluateReportGatekeeper(verbalReport);
    assert.strictEqual(res1.approved, false, 'Should reject verbal report lacking raw stdout/stderr');
    assert.ok(res1.reason.includes('raw terminal stdout/stderr'));

    // Case 2: Report missing physical byte check
    const noArtifactReport = `
    RAW EXECUTION TRANSCRIPT:
    $ node app.js
    stdout: "App running"
    Exit Code: 0
    CHAOS TESTING: PASS
    BENCHMARK: Throughput: 10,000 ops/sec, p50: 10us, p95: 15us, p99: 30us
    [A2G BLIND TEST: PASSED]
    `;
    const res2 = evaluateReportGatekeeper(noArtifactReport);
    assert.strictEqual(res2.approved, false, 'Should reject report missing physical file bytes audit');
    assert.ok(res2.reason.includes('Physical Artifact Audit'));

    // Case 3: Report missing benchmark SLA audit
    const noBenchmarkReport = `
    RAW EXECUTION TRANSCRIPT:
    $ node app.js
    stdout: "App running"
    Exit Code: 0
    PHYSICAL ARTIFACT AUDIT: file exists, 2048 bytes
    CHAOS TESTING: PASS
    [A2G BLIND TEST: PASSED]
    `;
    const res3 = evaluateReportGatekeeper(noBenchmarkReport);
    assert.strictEqual(res3.approved, false, 'Should reject report missing benchmark measurements');
    assert.ok(res3.reason.includes('empirical benchmark measurements'));

    // Case 4: Full empirical verified report
    const fullEmpiricalReport = `
    [A2G BLIND TEST REPORT - ZERO-HALLUCINATION & BENCHMARK EDITION]

    1. RAW EXECUTION TRANSCRIPT:
    Command: node src/index.js --benchmark
    Raw stdout: [Engine] Processed 100,000 items in 45ms.
    Exit Code: 0
    Elapsed: 45ms

    2. PHYSICAL ARTIFACT AUDIT:
    File: dist/bundle.js (Size: 45,120 bytes) - Status: VALID (> 0 bytes)

    3. ADVERSARIAL CHAOS TESTING:
    - Tier 1 (Empty/Null): Handled gracefully without crash.
    - Tier 2 (Boundary/Negative): Handled gracefully without crash.
    - Tier 3 (Unicode/Malicious): Handled gracefully without crash.

    4. EMPIRICAL BENCHMARK TABLE:
    - Throughput: 2,222,000 ops/sec vs SLA 1,000,000 ops/sec -> [PASS]
    - Latency p50: 0.35 us vs SLA 1.0 us -> [PASS]
    - Latency p95: 0.65 us vs SLA 2.0 us -> [PASS]
    - Latency p99: 0.95 us vs SLA 5.0 us -> [PASS]
    - Peak RAM: 18.2 MB vs SLA Budget 64 MB -> [PASS]

    5. AUTHENTIC USER EXPERIENCE:
    Instantaneous feedback, ergonomic CLI syntax.

    6. ANTI-HALLUCINATION VERIFICATION CHECKLIST:
    - [x] 1. Real command executed in host terminal.
    - [x] 2. Raw unedited stdout/stderr extracted.
    - [x] 3. Physical file verified with size > 0 bytes.
    - [x] 4. Benchmark measured Throughput, p50/p95/p99, and Peak RAM.
    - [x] 5. Zero simulated mocks or fabricated outputs.
    - [x] 6. Zero unhandled crashes across chaos scenarios.

    Final Sign-Off: [A2G BLIND TEST: PASSED]
    `;
    const res4 = evaluateReportGatekeeper(fullEmpiricalReport);
    assert.strictEqual(res4.approved, true, 'Should approve report meeting 100% empirical evidence criteria');

    console.log('  [PASS] All 4 Gatekeeper & Zero-Hallucination verification tests passed.\n');
    return true;
}

if (require.main === module) {
    try {
        runGatekeeperTests();
    } catch (err) {
        console.error('  [FAIL] Gatekeeper test failed:', err.message);
        process.exit(1);
    }
}

module.exports = runGatekeeperTests;
