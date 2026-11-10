#!/usr/bin/env node
/**
 * @file scripts/view-logs.js
 * @description Command-line inspection and debugging utility for A2G Super Logger.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const { superLogger } = require('../super-logger');

const args = process.argv.slice(2);
const options = {
    tail: 30,
    category: null,
    level: null,
    errorsOnly: false,
    statsOnly: false,
    lastExecOnly: false,
    jsonOutput: false,
    search: null
};

for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--stats') options.statsOnly = true;
    else if (a === '--last-exec') options.lastExecOnly = true;
    else if (a === '--errors' || a === '--error') options.errorsOnly = true;
    else if (a === '--json') options.jsonOutput = true;
    else if (a.startsWith('--tail=')) options.tail = parseInt(a.split('=')[1], 10);
    else if (a === '--tail' && args[i + 1]) options.tail = parseInt(args[++i], 10);
    else if (a.startsWith('--category=')) options.category = a.split('=')[1];
    else if (a === '--category' && args[i + 1]) options.category = args[++i];
    else if (a.startsWith('--level=')) options.level = a.split('=')[1];
    else if (a === '--level' && args[i + 1]) options.level = args[++i];
    else if (a.startsWith('--search=')) options.search = a.split('=')[1];
    else if (a === '--search' && args[i + 1]) options.search = args[++i];
    else if (a === '--help' || a === '-h') {
        printHelp();
        process.exit(0);
    }
}

function printHelp() {
    console.log(`
A2G Super Logger CLI Inspector
Usage:
  node scripts/view-logs.js [options]
  npm run logs -- [options]

Options:
  --stats               Display system, memory, and logging statistics
  --last-exec           Display full dump of the most recent shell/process execution
  --errors              Display only ERROR level events
  --tail <num>          Display last N log lines (default: 30)
  --category <cat>      Filter by category (HTTP_IN, HTTP_OUT, WS_IN, WS_OUT, EXEC_START, EXEC_DONE, FS_ACTION, CLIENT_EVENT)
  --level <level>       Filter by level (DEBUG, INFO, WARN, ERROR)
  --search <term>       Filter logs by substring search
  --json                Output results as formatted JSON
  --help, -h            Show this help manual
`);
}

function main() {
    if (options.statsOnly) {
        const stats = superLogger.getStats();
        console.log(JSON.stringify(stats, null, 2));
        return;
    }

    if (options.lastExecOnly) {
        const dumps = superLogger.getExecutionDumps(1);
        if (dumps.length === 0) {
            console.log('No execution dumps found in logs/executions/');
            return;
        }
        console.log('=== LATEST EXECUTION DUMP ===');
        console.log(JSON.stringify(dumps[0], null, 2));
        return;
    }

    const logFile = path.resolve(__dirname, '..', 'bridge.log');
    const jsonlFile = path.resolve(__dirname, '..', 'bridge.jsonl');

    if (options.jsonOutput || options.category || options.level || options.errorsOnly || options.search) {
        if (!fs.existsSync(jsonlFile)) {
            console.log('No bridge.jsonl log found.');
            return;
        }

        const lines = fs.readFileSync(jsonlFile, 'utf8').trim().split('\n');
        let events = [];

        for (const line of lines) {
            if (!line.trim()) continue;
            try {
                events.push(JSON.parse(line));
            } catch {}
        }

        if (options.errorsOnly) {
            events = events.filter(e => e.level === 'ERROR' || e.level === 'FATAL');
        }
        if (options.category) {
            const cat = options.category.toUpperCase();
            events = events.filter(e => (e.category || '').includes(cat));
        }
        if (options.level) {
            const lvl = options.level.toUpperCase();
            events = events.filter(e => e.level === lvl);
        }
        if (options.search) {
            const term = options.search.toLowerCase();
            events = events.filter(e => JSON.stringify(e).toLowerCase().includes(term));
        }

        const sliced = events.slice(-options.tail);

        if (options.jsonOutput) {
            console.log(JSON.stringify(sliced, null, 2));
        } else {
            console.log(`=== A2G SUPER LOG (Filtered: ${sliced.length} events) ===\n`);
            for (const ev of sliced) {
                const req = ev.reqId && ev.reqId !== '-' ? ` [${ev.reqId}]` : '';
                console.log(`[${ev.timestamp}] [${ev.level}] [${ev.category}]${req} ${ev.event}`);
                if (ev.data?.summary) {
                    console.log(`   -> ${ev.data.summary}`);
                }
                if (ev.details?.stdout) {
                    console.log(`   [stdout]: ${ev.details.stdout.trim()}`);
                }
                if (ev.details?.stderr) {
                    console.log(`   [stderr]: ${ev.details.stderr.trim()}`);
                }
            }
        }
        return;
    }

    // Default: tail mainTextLog
    if (!fs.existsSync(logFile)) {
        console.log('No bridge.log found.');
        return;
    }

    const content = fs.readFileSync(logFile, 'utf8');
    const lines = content.trim().split('\n');
    const tailLines = lines.slice(-options.tail);

    console.log(`=== A2G BRIDGE LOG (Tail ${tailLines.length} lines) ===\n`);
    console.log(tailLines.join('\n'));
}

main();
