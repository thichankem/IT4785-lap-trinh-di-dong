#!/usr/bin/env node
/**
 * @file scan.js
 * @description Fast Static Application Security Scanner for A2G.
 */

'use strict';

const fs = require('fs');
const path = require('path');

const targetDir = path.resolve(process.argv[2] || '.');

const RULES = [
    {
        id: 'SEC-001',
        name: 'Hardcoded Secret / Token',
        severity: 'HIGH',
        regex: /(?:api[_-]?key|secret|token|password|auth[_-]?token)\s*[:=]\s*['"][a-zA-Z0-9_\-]{16,}['"]/i
    },
    {
        id: 'SEC-002',
        name: 'Dangerous Dynamic Eval',
        severity: 'CRITICAL',
        regex: /\b(?:eval|Function)\s*\(/
    },
    {
        id: 'SEC-003',
        name: 'Potential Command Injection',
        severity: 'HIGH',
        regex: /(?:exec|execSync)\s*\(\s*`[^`]*\$\{/
    },
    {
        id: 'SEC-004',
        name: 'Potential Path Traversal',
        severity: 'MEDIUM',
        regex: /path\.join\s*\([^)]*\.\.\//
    }
];

function scanDirectory(dir) {
    const findings = [];
    const ignored = ['.git', 'node_modules', '__pycache__', 'dist', 'build', '.venv', 'venv', 'logs'];

    function walk(current) {
        let entries = [];
        try { entries = fs.readdirSync(current, { withFileTypes: true }); } catch { return; }

        for (const e of entries) {
            if (ignored.includes(e.name)) continue;
            const fullPath = path.join(current, e.name);

            if (e.isDirectory()) {
                walk(fullPath);
            } else if (e.isFile()) {
                const ext = path.extname(e.name).toLowerCase();
                if (['.js', '.ts', '.py', '.json', '.env', '.yaml', '.yml'].includes(ext)) {
                    try {
                        const content = fs.readFileSync(fullPath, 'utf8');
                        const lines = content.split('\n');

                        for (let lineNum = 0; lineNum < lines.length; lineNum++) {
                            const line = lines[lineNum];
                            for (const rule of RULES) {
                                if (rule.regex.test(line)) {
                                    findings.push({
                                        file: path.relative(targetDir, fullPath).replace(/\\/g, '/'),
                                        line: lineNum + 1,
                                        snippet: line.trim().slice(0, 80),
                                        ruleId: rule.id,
                                        ruleName: rule.name,
                                        severity: rule.severity
                                    });
                                }
                            }
                        }
                    } catch {}
                }
            }
        }
    }

    walk(dir);
    return findings;
}

function run() {
    const findings = scanDirectory(targetDir);
    console.log('[A2G SECURITY AUDIT REPORT]');
    console.log(`Audited Target: ${targetDir}`);
    console.log(`Total Findings: ${findings.length}`);
    console.log('');

    if (findings.length === 0) {
        console.log('No high or critical security vulnerabilities detected. Codebase hygiene verified.');
        console.log('\nVERDICT: [A2G SECURITY AUDIT: PASSED]');
        process.exit(0);
    }

    console.log('| Severity | Rule ID | Issue | Location | Sample |');
    console.log('| :--- | :--- | :--- | :--- | :--- |');
    for (const f of findings.slice(0, 20)) {
        console.log(`| ${f.severity} | ${f.ruleId} | ${f.ruleName} | ${f.file}:${f.line} | \`${f.snippet.replace(/\|/g, '\\|')}\` |`);
    }

    const hasCritical = findings.some(f => f.severity === 'CRITICAL');
    console.log('');
    console.log(`VERDICT: ${hasCritical ? '[A2G SECURITY AUDIT: FAILED - CRITICAL ISSUES DETECTED]' : '[A2G SECURITY AUDIT: WARNING - ADVISORY ISSUES]'}`);
    process.exit(hasCritical ? 1 : 0);
}

run();
