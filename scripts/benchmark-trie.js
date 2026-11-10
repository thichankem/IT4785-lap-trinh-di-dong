/**
 * @file benchmark-trie.js
 * @description Empirical Micro-Benchmark for Trie implementations:
 * Measures throughput (ops/sec), latency percentiles (p50, p95, p99),
 * and Peak RSS RAM footprint.
 */

'use strict';

const { Trie, DoubleArrayTrie, RadixTrie, FlatTrie } = require('../src/trie');

function formatMemory(bytes) {
    return (bytes / 1024 / 1024).toFixed(2);
}

function calculatePercentiles(latencies) {
    if (latencies.length === 0) return { p50: 0, p95: 0, p99: 0 };
    const sorted = Array.from(latencies).sort((a, b) => a - b);
    const p50 = sorted[Math.floor(sorted.length * 0.50)];
    const p95 = sorted[Math.floor(sorted.length * 0.95)];
    const p99 = sorted[Math.floor(sorted.length * 0.99)];
    return { p50, p95, p99 };
}

function runBenchmark() {
    const wordCount = 10000;
    const words = [];
    const prefixes = ['app', 'test', 'data', 'user', 'sys', 'web', 'net', 'api', 'core', 'algo'];

    for (let i = 0; i < wordCount; i++) {
        const prefix = prefixes[i % prefixes.length];
        words.push(`${prefix}_record_${i}_${(i * 1337).toString(36)}`);
    }

    console.log('[A2G TRIE EMPIRICAL BENCHMARK]');
    console.log(`Dataset: ${wordCount} synthetic lexical keys`);

    // 1. Dynamic Trie Insertion & Lookup
    const trie = new Trie();
    const insertLatencies = [];
    const t0 = process.hrtime.bigint();

    for (let i = 0; i < wordCount; i++) {
        const s = process.hrtime.bigint();
        trie.insert(words[i], i);
        const e = process.hrtime.bigint();
        insertLatencies.push(Number(e - s) / 1e6); // ms
    }
    const t1 = process.hrtime.bigint();
    const insertDurationSec = Number(t1 - t0) / 1e9;
    const insertThroughput = Math.round(wordCount / insertDurationSec);
    const insertP = calculatePercentiles(insertLatencies);

    // 2. Dynamic Trie Lookup
    const lookupLatencies = [];
    const t2 = process.hrtime.bigint();
    for (let i = 0; i < wordCount; i++) {
        const s = process.hrtime.bigint();
        trie.has(words[i]);
        const e = process.hrtime.bigint();
        lookupLatencies.push(Number(e - s) / 1e6);
    }
    const t3 = process.hrtime.bigint();
    const lookupDurationSec = Number(t3 - t2) / 1e9;
    const lookupThroughput = Math.round(wordCount / lookupDurationSec);
    const lookupP = calculatePercentiles(lookupLatencies);

    // 3. Prefix Subtree Autocomplete
    const prefixLatencies = [];
    const t4 = process.hrtime.bigint();
    for (let i = 0; i < prefixes.length * 100; i++) {
        const p = prefixes[i % prefixes.length];
        const s = process.hrtime.bigint();
        trie.keysWithPrefix(p, 50);
        const e = process.hrtime.bigint();
        prefixLatencies.push(Number(e - s) / 1e6);
    }
    const t5 = process.hrtime.bigint();
    const prefixQueries = prefixes.length * 100;
    const prefixDurationSec = Number(t5 - t4) / 1e9;
    const prefixThroughput = Math.round(prefixQueries / prefixDurationSec);
    const prefixP = calculatePercentiles(prefixLatencies);

    // 4. DoubleArrayTrie Compilation & Zero-Allocation Search
    const compileStart = process.hrtime.bigint();
    const dat = trie.toDoubleArrayTrie();
    const compileEnd = process.hrtime.bigint();
    const compileMs = (Number(compileEnd - compileStart) / 1e6).toFixed(2);

    const datLookupLatencies = [];
    const t6 = process.hrtime.bigint();
    for (let i = 0; i < wordCount; i++) {
        const s = process.hrtime.bigint();
        dat.search(words[i]);
        const e = process.hrtime.bigint();
        datLookupLatencies.push(Number(e - s) / 1e6);
    }
    const t7 = process.hrtime.bigint();
    const datDurationSec = Number(t7 - t6) / 1e9;
    const datThroughput = Math.round(wordCount / datDurationSec);
    const datP = calculatePercentiles(datLookupLatencies);

    // 5. RadixTrie
    const rt = new RadixTrie();
    for (let i = 0; i < 2000; i++) {
        rt.insert(words[i], i);
    }

    // 6. FlatTrie
    const ft = new FlatTrie(wordCount * 10);
    for (let i = 0; i < 2000; i++) {
        ft.insert(words[i], i);
    }

    const mem = process.memoryUsage();

    console.log('\n| Component / Operation | Measured Throughput | p50 Latency | p95 Latency | p99 Latency |');
    console.log('| :--- | :--- | :--- | :--- | :--- |');
    console.log(`| Trie Insert | ${insertThroughput.toLocaleString()} ops/sec | ${insertP.p50.toFixed(4)} ms | ${insertP.p95.toFixed(4)} ms | ${insertP.p99.toFixed(4)} ms |`);
    console.log(`| Trie Lookup (Exact) | ${lookupThroughput.toLocaleString()} ops/sec | ${lookupP.p50.toFixed(4)} ms | ${lookupP.p95.toFixed(4)} ms | ${lookupP.p99.toFixed(4)} ms |`);
    console.log(`| Trie Prefix Search (limit 50) | ${prefixThroughput.toLocaleString()} ops/sec | ${prefixP.p50.toFixed(4)} ms | ${prefixP.p95.toFixed(4)} ms | ${prefixP.p99.toFixed(4)} ms |`);
    console.log(`| DoubleArrayTrie Zero-Alloc Lookup | ${datThroughput.toLocaleString()} ops/sec | ${datP.p50.toFixed(4)} ms | ${datP.p95.toFixed(4)} ms | ${datP.p99.toFixed(4)} ms |`);

    console.log('\nMemory Profile:');
    console.log(`- Peak RSS RAM: ${formatMemory(mem.rss)} MB`);
    console.log(`- Heap Used: ${formatMemory(mem.heapUsed)} MB`);
    console.log(`- Heap Total: ${formatMemory(mem.heapTotal)} MB`);
    console.log(`- Total Trie Nodes: ${trie.nodeCount.toLocaleString()}`);
    console.log(`- DoubleArray Buffer: ${(dat.bufferSizeBytes / 1024).toFixed(1)} KB (Compiled in ${compileMs} ms)`);
}

runBenchmark();
