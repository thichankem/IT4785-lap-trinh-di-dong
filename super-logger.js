/**
 * @file super-logger.js
 * @description High-fidelity Super Logging Subsystem for A2G Bridge.
 * Captures, structures, and persists EVERY event across HTTP, WebSocket,
 * Shell execution, Sub-Agents, File Actions, and Extension Client events.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');

class SuperLogger {
    constructor(options = {}) {
        this.baseDir = options.baseDir || path.resolve(__dirname);
        this.logsDir = options.logsDir || path.join(this.baseDir, 'logs');
        this.execDir = path.join(this.logsDir, 'executions');
        this.clientDir = path.join(this.logsDir, 'client');
        this.mainTextLog = options.mainTextLog || path.join(this.baseDir, 'bridge.log');
        this.mainJsonLog = options.mainJsonLog || path.join(this.baseDir, 'bridge.jsonl');
        
        this.maxBufferLength = options.maxBufferLength || 5000;
        this.recentEvents = []; // In-memory ring buffer for rapid API queries
        this.stats = {
            totalEvents: 0,
            byCategory: {},
            byLevel: { TRACE: 0, DEBUG: 0, INFO: 0, WARN: 0, ERROR: 0, AUDIT: 0 },
            totalExecutions: 0,
            failedExecutions: 0,
            wsMessagesIn: 0,
            wsMessagesOut: 0,
            httpRequests: 0,
            startTime: new Date().toISOString()
        };

        this._ensureDirectories();
    }

    _ensureDirectories() {
        try {
            if (!fs.existsSync(this.logsDir)) fs.mkdirSync(this.logsDir, { recursive: true });
            if (!fs.existsSync(this.execDir)) fs.mkdirSync(this.execDir, { recursive: true });
            if (!fs.existsSync(this.clientDir)) fs.mkdirSync(this.clientDir, { recursive: true });
        } catch (err) {
            console.error('[SUPER-LOGGER] Failed to create directories:', err.message);
        }
    }

    _getDateString() {
        return new Date().toISOString().slice(0, 10);
    }

    _safeStringify(obj, space = null) {
        if (typeof obj === 'string') return obj;
        try {
            return JSON.stringify(obj, (k, v) => {
                if (typeof v === 'bigint') return v.toString();
                if (v instanceof Error) {
                    return { message: v.message, stack: v.stack, name: v.name, code: v.code };
                }
                return v;
            }, space);
        } catch {
            return String(obj);
        }
    }

    _appendFileSafe(filePath, text) {
        try {
            fs.appendFileSync(filePath, text, 'utf8');
        } catch (err) {
            // Fallback to console if file system write fails
            console.error(`[SUPER-LOGGER] Disk write failed for ${filePath}:`, err.message);
        }
    }

    writeEntry(entry) {
        const timestamp = entry.timestamp || new Date().toISOString();
        const level = (entry.level || 'INFO').toUpperCase();
        const category = (entry.category || 'SYSTEM').toUpperCase();
        const event = entry.event || 'LOG';
        const reqId = entry.reqId || '-';
        const data = entry.data || {};
        const details = entry.details || null;

        // Update statistics
        this.stats.totalEvents++;
        this.stats.byLevel[level] = (this.stats.byLevel[level] || 0) + 1;
        this.stats.byCategory[category] = (this.stats.byCategory[category] || 0) + 1;

        const record = {
            id: crypto.randomUUID(),
            timestamp,
            level,
            category,
            event,
            reqId,
            pid: process.pid,
            data,
            details
        };

        // Save to in-memory ring buffer
        this.recentEvents.push(record);
        if (this.recentEvents.length > this.maxBufferLength) {
            this.recentEvents.shift();
        }

        // 1. Format Human-Readable Text Line
        let headline = `[${timestamp}] [${level}] [${category}]`;
        if (reqId && reqId !== '-') headline += ` [${reqId}]`;
        headline += ` ${event}`;
        if (typeof data.summary === 'string') {
            headline += ` - ${data.summary}`;
        } else if (typeof data.message === 'string') {
            headline += ` - ${data.message}`;
        }

        let fullText = headline + '\n';
        if (details) {
            const detailStr = typeof details === 'string' ? details : this._safeStringify(details, 2);
            fullText += '  | Details: ' + detailStr.split('\n').join('\n  | ') + '\n';
        }
        if (data && Object.keys(data).length > 0 && !data.summary && !data.message) {
            const dataStr = this._safeStringify(data, 2);
            fullText += '  | Data: ' + dataStr.split('\n').join('\n  | ') + '\n';
        }

        // 2. Format JSONL Line
        const jsonlLine = this._safeStringify(record) + '\n';

        // 3. Write to Main Logs
        this._appendFileSafe(this.mainTextLog, fullText);
        this._appendFileSafe(this.mainJsonLog, jsonlLine);

        // 4. Write to Daily Partitioned Logs
        const dateStr = this._getDateString();
        const dailyText = path.join(this.logsDir, `a2g-${dateStr}.log`);
        const dailyJson = path.join(this.logsDir, `a2g-${dateStr}.jsonl`);
        this._appendFileSafe(dailyText, fullText);
        this._appendFileSafe(dailyJson, jsonlLine);

        return record;
    }

    // =========================================================================
    // HTTP LOGGING (FULL REQUEST & RESPONSE)
    // =========================================================================

    logHttpReq(reqId, method, url, headers, body, remoteAddress) {
        this.stats.httpRequests++;
        const summary = `${method} ${url} from ${remoteAddress}`;
        return this.writeEntry({
            level: 'INFO',
            category: 'HTTP_IN',
            event: 'HTTP_REQUEST_RECEIVED',
            reqId,
            data: {
                summary,
                method,
                url,
                remoteAddress,
                headers: headers || {},
                body: body || null,
                bodyLength: body ? (typeof body === 'string' ? body.length : JSON.stringify(body).length) : 0
            }
        });
    }

    logHttpRes(reqId, method, url, statusCode, headers, body, durationMs) {
        const level = statusCode >= 400 ? (statusCode >= 500 ? 'ERROR' : 'WARN') : 'INFO';
        const summary = `${method} ${url} -> Status ${statusCode} (${durationMs.toFixed(2)}ms)`;
        return this.writeEntry({
            level,
            category: 'HTTP_OUT',
            event: 'HTTP_RESPONSE_SENT',
            reqId,
            data: {
                summary,
                method,
                url,
                statusCode,
                durationMs,
                headers: headers || {},
                body: body || null,
                bodyLength: body ? (typeof body === 'string' ? body.length : JSON.stringify(body).length) : 0
            }
        });
    }

    // =========================================================================
    // WEBSOCKET LOGGING (FULL BIDIRECTIONAL MESSAGES)
    // =========================================================================

    logWsConnect(socketId, remoteIp, reqUrl) {
        return this.writeEntry({
            level: 'INFO',
            category: 'WS_LIFECYCLE',
            event: 'WS_CLIENT_CONNECTED',
            reqId: socketId,
            data: {
                summary: `WebSocket connected from ${remoteIp}`,
                socketId,
                remoteIp,
                reqUrl
            }
        });
    }

    logWsDisconnect(socketId, code, reason) {
        return this.writeEntry({
            level: 'INFO',
            category: 'WS_LIFECYCLE',
            event: 'WS_CLIENT_DISCONNECTED',
            reqId: socketId,
            data: {
                summary: `WebSocket disconnected (code: ${code}, reason: "${reason || 'none'}")`,
                socketId,
                code,
                reason
            }
        });
    }

    logWsIn(socketId, rawMessage, parsedData) {
        this.stats.wsMessagesIn++;
        const msgType = parsedData?.type || 'UNKNOWN';
        const reqId = parsedData?.reqId || socketId;
        return this.writeEntry({
            level: 'DEBUG',
            category: 'WS_IN',
            event: `WS_MSG_${msgType}`,
            reqId,
            data: {
                summary: `WS Inbound: ${msgType} (${rawMessage.length} bytes)`,
                socketId,
                type: msgType,
                payload: parsedData || rawMessage,
                rawLength: rawMessage.length
            }
        });
    }

    logWsOut(socketId, messageObj) {
        this.stats.wsMessagesOut++;
        const msgType = messageObj?.type || 'UNKNOWN';
        const reqId = messageObj?.reqId || socketId;
        const rawStr = this._safeStringify(messageObj);
        return this.writeEntry({
            level: 'DEBUG',
            category: 'WS_OUT',
            event: `WS_SEND_${msgType}`,
            reqId,
            data: {
                summary: `WS Outbound: ${msgType} (${rawStr.length} bytes)`,
                socketId,
                type: msgType,
                payload: messageObj,
                rawLength: rawStr.length
            }
        });
    }

    // =========================================================================
    // EXECUTION & SHELL PROCESS LOGGING (FULL UNTRUNCATED AUDIT)
    // =========================================================================

    logExecStart(execId, rawCommand, sanitizedCommand, cwd, envDelta, project) {
        this.stats.totalExecutions++;
        return this.writeEntry({
            level: 'INFO',
            category: 'EXEC_START',
            event: 'PROCESS_EXECUTION_INITIATED',
            reqId: execId,
            data: {
                summary: `Executing: ${sanitizedCommand}`,
                execId,
                project,
                cwd,
                rawCommand,
                sanitizedCommand,
                envDelta: envDelta || {}
            }
        });
    }

    logExecDone(execId, command, exitCode, durationMs, stdout, stderr, cwd, project) {
        const level = exitCode === 0 ? 'INFO' : 'ERROR';
        if (exitCode !== 0) this.stats.failedExecutions++;

        const record = this.writeEntry({
            level,
            category: 'EXEC_DONE',
            event: 'PROCESS_EXECUTION_COMPLETED',
            reqId: execId,
            data: {
                summary: `Completed: ExitCode: ${exitCode}, Duration: ${durationMs}ms, OutLen: ${(stdout || '').length}, ErrLen: ${(stderr || '').length}`,
                execId,
                project,
                cwd,
                command,
                exitCode,
                durationMs,
                stdoutLength: (stdout || '').length,
                stderrLength: (stderr || '').length
            },
            details: {
                stdout: stdout || '',
                stderr: stderr || ''
            }
        });

        // Save dedicated execution dump file for deep post-mortem analysis
        this.saveExecutionDump(execId, {
            execId,
            timestamp: new Date().toISOString(),
            project,
            cwd,
            command,
            exitCode,
            durationMs,
            stdout: stdout || '',
            stderr: stderr || '',
            systemMemory: process.memoryUsage()
        });

        return record;
    }

    saveExecutionDump(execId, data) {
        try {
            const filename = `${Date.now()}_${execId.replace(/[^a-zA-Z0-9_-]/g, '_')}.json`;
            const filePath = path.join(this.execDir, filename);
            fs.writeFileSync(filePath, this._safeStringify(data, 2), 'utf8');
        } catch (err) {
            console.error('[SUPER-LOGGER] Failed to save execution dump:', err.message);
        }
    }

    // =========================================================================
    // SUB-AGENT & ORCHESTRATION LOGGING
    // =========================================================================

    logSubAgentEvent(event, projectId, role, details) {
        return this.writeEntry({
            level: 'INFO',
            category: 'SUBAGENT',
            event: `SUBAGENT_${event.toUpperCase()}`,
            data: {
                summary: `Sub-Agent [${role}] in '${projectId}': ${event}`,
                projectId,
                role,
                ...details
            }
        });
    }

    logFsAction(action, targetPath, details = {}) {
        return this.writeEntry({
            level: 'INFO',
            category: 'FS_ACTION',
            event: `FS_${action.toUpperCase()}`,
            data: {
                summary: `FS Action [${action}] on '${targetPath}'`,
                action,
                path: targetPath,
                ...details
            }
        });
    }

    logContextAudit(projectDir, stats) {
        return this.writeEntry({
            level: 'INFO',
            category: 'CONTEXT_AUDIT',
            event: 'WORKSPACE_CONTEXT_SURVEYED',
            data: {
                summary: `Surveyed context of ${projectDir}: ${stats.fileCount || 0} files`,
                projectDir,
                ...stats
            }
        });
    }

    // =========================================================================
    // CLIENT LOG INGESTION (CHROME EXTENSION TELEMETRY)
    // =========================================================================

    logClientEvent(clientType, eventName, clientData) {
        return this.writeEntry({
            level: 'INFO',
            category: 'CLIENT_EVENT',
            event: `CLIENT_${eventName.toUpperCase()}`,
            data: {
                summary: `[${clientType}] ${eventName}: ${clientData.message || this._safeStringify(clientData)}`,
                clientType,
                eventName,
                clientData
            }
        });
    }

    // =========================================================================
    // QUERY & MANAGEMENT APIS
    // =========================================================================

    queryLogs(options = {}) {
        const {
            category = null,
            level = null,
            search = null,
            reqId = null,
            limit = 100,
            reverse = true
        } = options;

        let results = [...this.recentEvents];

        if (category) {
            const catUpper = category.toUpperCase();
            results = results.filter(e => e.category.includes(catUpper));
        }
        if (level) {
            const lvlUpper = level.toUpperCase();
            results = results.filter(e => e.level === lvlUpper);
        }
        if (reqId) {
            results = results.filter(e => e.reqId === reqId);
        }
        if (search) {
            const term = search.toLowerCase();
            results = results.filter(e => {
                const str = this._safeStringify(e).toLowerCase();
                return str.includes(term);
            });
        }

        if (reverse) results.reverse();
        return results.slice(0, parseInt(limit, 10) || 100);
    }

    getExecutionDumps(limit = 50) {
        try {
            if (!fs.existsSync(this.execDir)) return [];
            const files = fs.readdirSync(this.execDir)
                .filter(f => f.endsWith('.json'))
                .sort()
                .reverse()
                .slice(0, limit);

            return files.map(file => {
                try {
                    const content = fs.readFileSync(path.join(this.execDir, file), 'utf8');
                    return { file, data: JSON.parse(content) };
                } catch {
                    return { file, error: 'Failed to read' };
                }
            });
        } catch {
            return [];
        }
    }

    getStats() {
        return {
            ...this.stats,
            system: {
                platform: os.platform(),
                nodeVersion: process.version,
                pid: process.pid,
                uptimeSeconds: Math.round(process.uptime()),
                memoryUsageMb: {
                    rss: (process.memoryUsage().rss / (1024 * 1024)).toFixed(2),
                    heapTotal: (process.memoryUsage().heapTotal / (1024 * 1024)).toFixed(2),
                    heapUsed: (process.memoryUsage().heapUsed / (1024 * 1024)).toFixed(2)
                }
            },
            storage: {
                logsDir: this.logsDir,
                mainTextLogSize: fs.existsSync(this.mainTextLog) ? fs.statSync(this.mainTextLog).size : 0,
                mainJsonLogSize: fs.existsSync(this.mainJsonLog) ? fs.statSync(this.mainJsonLog).size : 0
            }
        };
    }

    clearLogs() {
        const backupTime = Date.now();
        try {
            if (fs.existsSync(this.mainTextLog)) {
                fs.renameSync(this.mainTextLog, `${this.mainTextLog}.${backupTime}.bak`);
            }
            if (fs.existsSync(this.mainJsonLog)) {
                fs.renameSync(this.mainJsonLog, `${this.mainJsonLog}.${backupTime}.bak`);
            }
            this.recentEvents = [];
            this.stats.totalEvents = 0;
            return { success: true, backupSuffix: backupTime };
        } catch (err) {
            return { success: false, error: err.message };
        }
    }
}

// Singleton instance
const superLogger = new SuperLogger();

module.exports = {
    SuperLogger,
    superLogger
};
