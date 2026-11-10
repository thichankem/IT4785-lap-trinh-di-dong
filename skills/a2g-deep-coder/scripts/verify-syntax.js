#!/usr/bin/env node
/**
 * @file verify-syntax.js
 * @description Fast Syntax & AST Validator for workspace source files.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const targetDir = path.resolve(process.argv[2] || '.');

function checkJsSyntax(filePath) {
    try {
        const code = fs.readFileSync(filePath, 'utf8');
        new vm.Script(code, { filename: filePath });
        return { valid: true };
    } catch (e) {
        return { valid: false, error: e.message, line: e.stack?.match(/:(\d+):/)?.[1] || '?' };
    }
}

function checkJsonSyntax(filePath) {
    try {
        JSON.parse(fs.readFileSync(filePath, 'utf8'));
        return { valid: true };
    } catch (e) {
        return { valid: false, error: e.message };
    }
}

function run() {
    const ignored = ['.git', 'node_modules', '__pycache__', 'dist', 'build', '.venv', 'venv', 'logs'];
    const failures = [];
    let checkedCount = 0;

    function walk(dir) {
        let entries = [];
        try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }

        for (const e of entries) {
            if (ignored.includes(e.name)) continue;
            const fullPath = path.join(dir, e.name);

            if (e.isDirectory()) {
                walk(fullPath);
            } else if (e.isFile()) {
                const ext = path.extname(e.name).toLowerCase();
                const rel = path.relative(targetDir, fullPath).replace(/\\/g, '/');

                if (['.js', '.mjs', '.cjs'].includes(ext)) {
                    checkedCount++;
                    const res = checkJsSyntax(fullPath);
                    if (!res.valid) failures.push({ file: rel, error: res.error, line: res.line });
                } else if (ext === '.json') {
                    checkedCount++;
                    const res = checkJsonSyntax(fullPath);
                    if (!res.valid) failures.push({ file: rel, error: res.error, line: 'JSON' });
                }
            }
        }
    }

    walk(targetDir);

    console.log('[A2G CODE SYNTAX AUDIT REPORT]');
    console.log(`Directory: ${targetDir}`);
    console.log(`Files Checked: ${checkedCount}`);
    console.log(`Syntax Failures: ${failures.length}`);
    console.log('');

    if (failures.length === 0) {
        console.log(`All ${checkedCount} evaluated files passed syntax checks cleanly.`);
        console.log('\nVERDICT: [A2G SYNTAX AUDIT: PASSED]');
        process.exit(0);
    }

    console.log('| File | Error | Location |');
    console.log('| :--- | :--- | :--- |');
    for (const f of failures) {
        console.log(`| \`${f.file}\` | ${f.error} | Line ${f.line} |`);
    }

    console.log('\nVERDICT: [A2G SYNTAX AUDIT: FAILED]');
    process.exit(1);
}

run();
