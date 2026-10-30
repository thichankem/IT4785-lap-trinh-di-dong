/**
 * @file protocol.test.js
 * @description Verifies A2G Protocol v8.0 specifications, role boundaries, and algorithmic mandates.
 */

'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

function runProtocolTests() {
    console.log('Testing: A2G Protocol Specification & Directives');

    const protoPath = path.join(__dirname, '..', 'A2G_PROTOCOL.md');
    const promptPath = path.join(__dirname, '..', 'GEMINI_PROMPT.md');
    const contentPath = path.join(__dirname, '..', 'extension', 'content.js');

    assert.ok(fs.existsSync(protoPath), 'A2G_PROTOCOL.md must exist');
    assert.ok(fs.existsSync(promptPath), 'GEMINI_PROMPT.md must exist');
    assert.ok(fs.existsSync(contentPath), 'extension/content.js must exist');

    const protoText = fs.readFileSync(protoPath, 'utf8');
    const promptText = fs.readFileSync(promptPath, 'utf8');
    const contentText = fs.readFileSync(contentPath, 'utf8');

    // 1. Mandatory 4 Phases
    assert.ok(protoText.includes('Phase 0: Mandatory Deep Context Audit'), 'Protocol mandates Phase 0');
    assert.ok(protoText.includes('Phase 1: 9-Item Hardcore Technical Specification'), 'Protocol mandates Phase 1');
    assert.ok(protoText.includes('Phase 2: Implementation by Coder Sub-Agent'), 'Protocol mandates Phase 2');
    assert.ok(protoText.includes('Phase 3: Zero-Hallucination Black-Box Empirical QA'), 'Protocol mandates Phase 3');

    // 2. 9-Item Technical Specification Architecture
    const specItems = [
        'Scope & High-Level Objective',
        'Architecture & Data Flow',
        'Deep Algorithmic Design & Asymptotic Complexity',
        'Empirical Performance Standards & SLA Benchmarks',
        'Data Contract & Crystal-Clear Output Schema',
        'Directory Structure & File Manifest',
        'Runtime Environment & Dependencies',
        'Test Matrix',
        'Independent Benchmark Specification'
    ];
    for (const item of specItems) {
        assert.ok(protoText.includes(item), `Protocol must define spec item: ${item}`);
    }

    // 3. Algorithmic Rigor & Big-O Complexity
    assert.ok(protoText.includes('Big-O Time Complexity'), 'Protocol mandates Big-O Time Complexity');
    assert.ok(protoText.includes('Big-O Space Complexity'), 'Protocol mandates Big-O Space Complexity');
    assert.ok(/invariants/i.test(protoText), 'Protocol mandates algorithmic invariants');

    // 4. Empirical Benchmark Metrics & SLAs
    assert.ok(protoText.includes('Throughput'), 'Protocol mandates Throughput benchmark');
    assert.ok(protoText.includes('p50'), 'Protocol mandates p50 latency');
    assert.ok(protoText.includes('p95'), 'Protocol mandates p95 latency');
    assert.ok(protoText.includes('p99'), 'Protocol mandates p99 latency');
    assert.ok(protoText.includes('Peak RSS Memory Budget'), 'Protocol mandates Peak RSS RAM budget');

    // 5. Role Boundary Matrix
    const expectedRoles = ['BRAIN', 'CODER', 'TESTER', 'WRITER', 'SECURITY', 'DEVOPS'];
    for (const role of expectedRoles) {
        assert.ok(protoText.includes(role), `Protocol matrix must define role: ${role}`);
    }

    // 6. Gemini Prompt Consistency
    assert.ok(promptText.includes('A2G PROTOCOL v8.0'), 'Prompt declares Protocol v8.0');
    assert.ok(promptText.includes('agentapi get-context'), 'Prompt requires context audit');
    assert.ok(promptText.includes('Big-O Time Complexity'), 'Prompt mandates Big-O analysis');
    assert.ok(promptText.includes('ANTI-HALLUCINATION VERIFICATION CHECKLIST'), 'Prompt includes anti-hallucination checklist');

    // 7. Extension Prompt Consistency
    assert.ok(contentText.includes('9-Item Hardcore Technical Specification') || contentText.includes('9-Item'), 'Extension defines 9-item spec');
    assert.ok(contentText.includes('Throughput') && contentText.includes('Latency p99'), 'Extension enforces SLA metrics');

    console.log('  [PASS] All 7 Protocol & Specification suites verified successfully.\n');
    return true;
}

if (require.main === module) {
    try {
        runProtocolTests();
    } catch (err) {
        console.error('  [FAIL] Protocol test failed:', err.message);
        process.exit(1);
    }
}

module.exports = runProtocolTests;
