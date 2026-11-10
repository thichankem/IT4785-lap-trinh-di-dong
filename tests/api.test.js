/**
 * @file api.test.js
 * @description Integration tests for HTTP endpoints and WebSocket communications.
 */

'use strict';

const assert = require('assert');
const http = require('http');
const { WebSocket } = require('ws');
const { createHttpServer, attachWebSocketServer } = require('../server');

function makeRequest(port, path, method = 'GET', body = null) {
    return new Promise((resolve, reject) => {
        const payload = body ? JSON.stringify(body) : null;
        const options = {
            hostname: '127.0.0.1',
            port,
            path,
            method,
            headers: {}
        };
        if (payload) {
            options.headers['Content-Type'] = 'application/json';
            options.headers['Content-Length'] = Buffer.byteLength(payload);
        }

        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    resolve({ statusCode: res.statusCode, body: JSON.parse(data) });
                } catch {
                    resolve({ statusCode: res.statusCode, body: data });
                }
            });
        });

        req.on('error', reject);
        if (payload) req.write(payload);
        req.end();
    });
}

async function runApiTests() {
    console.log('Testing: HTTP Endpoints & WebSocket Server Integration');

    const server = createHttpServer();
    const wss = attachWebSocketServer(server);

    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const testPort = server.address().port;

    try {
        // 1. Test /health
        const healthRes = await makeRequest(testPort, '/health');
        assert.strictEqual(healthRes.statusCode, 200, '/health should return 200');
        assert.strictEqual(healthRes.body.status, 'ok', 'health status should be ok');
        assert.strictEqual(healthRes.body.service, 'gemini-bridge');

        // 2. Test /api/context
        const ctxRes = await makeRequest(testPort, '/api/context');
        assert.strictEqual(ctxRes.statusCode, 200, '/api/context should return 200');
        assert.strictEqual(ctxRes.body.status, 'running');
        assert.ok(ctxRes.body.activeConversation, 'context should include activeConversation');

        // 3. Test /api/command with echo
        const cmdRes = await makeRequest(testPort, '/api/command', 'POST', {
            command: 'echo "a2g test ok"'
        });
        assert.strictEqual(cmdRes.statusCode, 200, '/api/command should return 200');
        assert.strictEqual(cmdRes.body.exitCode, 0, 'Exit code should be 0');
        assert.ok(cmdRes.body.stdout.includes('a2g test ok'), 'stdout should contain echo output');

        // 4. Test WebSocket IDENTIFY and INIT_ACK
        const ws = new WebSocket(`ws://127.0.0.1:${testPort}`);
        const wsAck = await new Promise((resolve, reject) => {
            const timeout = setTimeout(() => reject(new Error('WS handshake timeout')), 3000);
            ws.on('open', () => {
                ws.send(JSON.stringify({ type: 'IDENTIFY', client: 'gemini-web' }));
            });
            ws.on('message', (msg) => {
                try {
                    const data = JSON.parse(msg.toString());
                    if (data.type === 'INIT_ACK') {
                        clearTimeout(timeout);
                        resolve(data);
                    }
                } catch (e) {
                    reject(e);
                }
            });
            ws.on('error', reject);
        });

        assert.strictEqual(wsAck.type, 'INIT_ACK', 'WebSocket should reply with INIT_ACK');
        assert.ok(wsAck.context, 'INIT_ACK should contain context');

        ws.close();

        console.log('  [PASS] All 4 HTTP & WebSocket integration tests passed.\n');
        return true;
    } finally {
        await new Promise((resolve) => {
            wss.close(() => {
                server.close(resolve);
            });
        });
    }
}

if (require.main === module) {
    runApiTests()
        .then(() => process.exit(0))
        .catch((err) => {
            console.error('  [FAIL] API integration test failed:', err);
            process.exit(1);
        });
}

module.exports = runApiTests;
