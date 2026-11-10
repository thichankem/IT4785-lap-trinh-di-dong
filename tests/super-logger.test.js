/**
 * @file super-logger.test.js
 * @description Unit & integration tests for A2G Super Logger subsystem.
 */

'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const http = require('http');
const { SuperLogger, superLogger } = require('../super-logger');
const { createHttpServer } = require('../server');

function makeRequest(port, reqPath, method = 'GET', body = null) {
    return new Promise((resolve, reject) => {
        const payload = body ? (typeof body === 'string' ? body : JSON.stringify(body)) : null;
        const options = {
            hostname: '127.0.0.1',
            port,
            path: reqPath,
            method,
            headers: {}
        };
        if (payload) {
            options.headers['Content-Type'] = 'application/json';
            options.headers['Content-Length'] = Buffer.byteLength(payload);
        }

        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', chunk => { data += chunk; });
            res.on('end', () => {
                let parsed = null;
                try { parsed = JSON.parse(data); } catch { parsed = data; }
                resolve({ statusCode: res.statusCode, headers: res.headers, body: parsed, raw: data });
            });
        });

        req.on('error', reject);
        if (payload) req.write(payload);
        req.end();
    });
}

async function runSuperLoggerTests() {
    console.log('Testing: A2G Super Logger & Complete Post-Mortem Diagnostics');

    const tempDir = path.join(__dirname, '..', 'tmp-logger-test-' + Date.now());
    const customLogger = new SuperLogger({
        baseDir: tempDir,
        logsDir: path.join(tempDir, 'logs'),
        mainTextLog: path.join(tempDir, 'test.log'),
        mainJsonLog: path.join(tempDir, 'test.jsonl')
    });

    try {
        // 1. Direct Entry Writing
        const entry = customLogger.writeEntry({
            level: 'INFO',
            category: 'TEST_CAT',
            event: 'UNIT_TEST_EVENT',
            reqId: 'req-unit-1',
            data: { message: 'Hello Super Logger', score: 100 },
            details: 'Detailed multiline\nstack trace here'
        });

        assert.ok(entry.id, 'Entry must have an ID');
        assert.strictEqual(entry.level, 'INFO');
        assert.strictEqual(entry.category, 'TEST_CAT');
        assert.ok(fs.existsSync(path.join(tempDir, 'test.log')), 'mainTextLog must exist');
        assert.ok(fs.existsSync(path.join(tempDir, 'test.jsonl')), 'mainJsonLog must exist');

        const logContent = fs.readFileSync(path.join(tempDir, 'test.log'), 'utf8');
        assert.ok(logContent.includes('[TEST_CAT] [req-unit-1] UNIT_TEST_EVENT'));
        assert.ok(logContent.includes('Detailed multiline'));

        const jsonlContent = fs.readFileSync(path.join(tempDir, 'test.jsonl'), 'utf8');
        const parsedJsonl = JSON.parse(jsonlContent.trim());
        assert.strictEqual(parsedJsonl.reqId, 'req-unit-1');
        assert.strictEqual(parsedJsonl.data.score, 100);

        // 2. HTTP Request & Response Logging
        customLogger.logHttpReq('req-http-1', 'POST', '/api/command', { 'content-type': 'application/json' }, '{"cmd":"test"}', '127.0.0.1');
        customLogger.logHttpRes('req-http-1', 'POST', '/api/command', 200, {}, '{"status":"ok"}', 12.34);

        const httpEvents = customLogger.queryLogs({ category: 'HTTP', limit: 10 });
        assert.strictEqual(httpEvents.length, 2, 'Should find 2 HTTP log entries');

        // 3. Execution Start & Done with Artifact Dump
        const execId = 'exec-test-' + Date.now();
        customLogger.logExecStart(execId, 'node -e "console.log(42)"', 'node -e "console.log(42)"', tempDir, {}, 'TestProject');
        customLogger.logExecDone(execId, 'node -e "console.log(42)"', 0, 45, '42\n', '', tempDir, 'TestProject');

        const execDumps = customLogger.getExecutionDumps(5);
        assert.ok(execDumps.length >= 1, 'Should find at least 1 execution dump');
        const dump = execDumps[0].data;
        assert.strictEqual(dump.execId, execId);
        assert.strictEqual(dump.exitCode, 0);
        assert.strictEqual(dump.stdout, '42\n');
        assert.ok(dump.systemMemory, 'Dump must include systemMemory snapshot');

        // 4. Sub-Agent & Client Event Logging
        customLogger.logSubAgentEvent('spawned', 'TestProject', 'coder', { conversationId: 'uuid-123' });
        customLogger.logClientEvent('gemini-web', 'DOM_CODE_EXTRACTED', { command: 'agentapi get-context' });

        const subEvents = customLogger.queryLogs({ category: 'SUBAGENT' });
        assert.ok(subEvents.length >= 1, 'Should find subagent event');

        const clientEvents = customLogger.queryLogs({ category: 'CLIENT_EVENT' });
        assert.ok(clientEvents.length >= 1, 'Should find client event');

        // 5. Query Filtering
        const searchRes = customLogger.queryLogs({ search: 'Hello Super Logger' });
        assert.strictEqual(searchRes.length, 1, 'Should find event by search query');

        // 6. Test HTTP Endpoints on Live Test Server
        const testPort = 19888;
        const server = createHttpServer();
        await new Promise(r => server.listen(testPort, '127.0.0.1', r));

        try {
            // Test GET /api/logs/stats
            const statsRes = await makeRequest(testPort, '/api/logs/stats');
            assert.strictEqual(statsRes.statusCode, 200);
            assert.strictEqual(statsRes.body.status, 'ok');
            assert.ok(statsRes.body.stats.system.nodeVersion);

            // Test GET /api/logs (JSON query)
            const logsRes = await makeRequest(testPort, '/api/logs?limit=5');
            assert.strictEqual(logsRes.statusCode, 200);
            assert.strictEqual(logsRes.body.status, 'ok');
            assert.ok(Array.isArray(logsRes.body.events));

            // Test GET /api/logs/executions
            const dumpsRes = await makeRequest(testPort, '/api/logs/executions');
            assert.strictEqual(dumpsRes.statusCode, 200);
            assert.strictEqual(dumpsRes.body.status, 'ok');
            assert.ok(Array.isArray(dumpsRes.body.executions));

            // Test POST /api/logs/client (Extension telemetry ingestion)
            const clientPostRes = await makeRequest(testPort, '/api/logs/client', 'POST', {
                client: 'gemini-web-test',
                event: 'TEST_DOM_OBSERVE',
                message: 'Testing client telemetry'
            });
            assert.strictEqual(clientPostRes.statusCode, 200);
            assert.strictEqual(clientPostRes.body.logged, true);
        } finally {
            server.close();
        }

        console.log('  [PASS] All 6 Super Logger & Diagnostics suites verified successfully.\n');
        return true;
    } finally {
        // Clean up temp directory
        try {
            fs.rmSync(tempDir, { recursive: true, force: true });
        } catch {}
    }
}

if (require.main === module) {
    runSuperLoggerTests()
        .then(() => process.exit(0))
        .catch(err => {
            console.error('  [FAIL] Super Logger test failed:', err);
            process.exit(1);
        });
}

module.exports = runSuperLoggerTests;
