/**
 * @file trie.test.js
 * @description Comprehensive Unit Tests & Adversarial Chaos Fuzzing for A2G Trie.
 */

'use strict';

const assert = require('assert');
const { Trie, TrieNode, DoubleArrayTrie, RadixTrie, FlatTrie } = require('../src/trie');

function runTrieTests() {
    console.log('Testing: High-Performance Unicode Trie & Double-Array Flat Buffer');

    // 1. Initialization and Edge Cases
    const trieEmpty = new Trie();
    assert.strictEqual(trieEmpty.size, 0, 'Initial size should be 0');
    assert.strictEqual(trieEmpty.nodeCount, 1, 'Initial node count should be 1 (root node)');
    assert.strictEqual(trieEmpty.isEmpty, true, 'isEmpty should be true');

    const trieFromWords = new Trie(['apple', 'app', 'application', 'banana']);
    assert.strictEqual(trieFromWords.size, 4, 'Constructor should insert all 4 words');
    assert.strictEqual(trieFromWords.search('apple'), true);
    assert.strictEqual(trieFromWords.search('banana'), true);

    const trieFromTuples = new Trie([['user:1', { name: 'Alice' }], ['user:2', { name: 'Bob' }]]);
    assert.strictEqual(trieFromTuples.size, 2);
    assert.deepStrictEqual(trieFromTuples.get('user:1'), { name: 'Alice' });

    assert.throws(() => new Trie([123]), /TypeError/, 'Non-string / non-tuple in constructor should throw TypeError');

    // 2. Associative Insertion, Value Updates and Lookup
    const trie = new Trie();
    trie.insert('cat', 100);
    assert.strictEqual(trie.size, 1);
    assert.strictEqual(trie.search('cat'), true);
    assert.strictEqual(trie.has('cat'), true);
    assert.strictEqual(trie.get('cat'), 100);

    // Update existing key
    trie.insert('cat', 200);
    assert.strictEqual(trie.size, 1, 'Updating existing key must not increment size');
    assert.strictEqual(trie.get('cat'), 200);

    // Empty string key support
    trie.insert('', 'root-value');
    assert.strictEqual(trie.size, 2);
    assert.strictEqual(trie.search(''), true);
    assert.strictEqual(trie.get(''), 'root-value');

    // 3. Prefix Subtree Frequency Counters
    const pt = new Trie();
    pt.insert('apple');
    pt.insert('app');
    pt.insert('application');
    pt.insert('aptitude');
    pt.insert('banana');

    assert.strictEqual(pt.countPrefix('app'), 3, 'countPrefix("app") should be 3');
    assert.strictEqual(pt.countPrefix('ap'), 4, 'countPrefix("ap") should be 4');
    assert.strictEqual(pt.countPrefix('b'), 1, 'countPrefix("b") should be 1');
    assert.strictEqual(pt.countPrefix('c'), 0, 'countPrefix("c") should be 0');
    assert.strictEqual(pt.countPrefix(''), 5, 'countPrefix("") should be total count 5');

    assert.strictEqual(pt.startsWith('appl'), true);
    assert.strictEqual(pt.startsWith('ban'), true);
    assert.strictEqual(pt.startsWith('cat'), false);

    // 4. Prefix Key & Entry Retrieval with Limits
    const autoKeys = pt.keysWithPrefix('app');
    assert.deepStrictEqual(autoKeys, ['app', 'apple', 'application'], 'Should return lexicographically sorted matches');

    const autoKeysLimited = pt.keysWithPrefix('app', 2);
    assert.strictEqual(autoKeysLimited.length, 2, 'Should respect limit of 2');
    assert.deepStrictEqual(autoKeysLimited, ['app', 'apple']);

    const autoKeysZero = pt.keysWithPrefix('app', 0);
    assert.deepStrictEqual(autoKeysZero, [], 'Limit 0 should return empty array');

    const autoKeysNotFound = pt.keysWithPrefix('xyz');
    assert.deepStrictEqual(autoKeysNotFound, [], 'Non-matching prefix returns empty array');

    const autoEntries = pt.entriesWithPrefix('app', 1);
    assert.strictEqual(autoEntries.length, 1);
    assert.strictEqual(autoEntries[0].key, 'app');

    // 5. Longest Common Prefix (LCP)
    const lcpTrie1 = new Trie(['interspecies', 'interstellar', 'interstate']);
    assert.strictEqual(lcpTrie1.longestCommonPrefix(), 'inters');

    const lcpTrie2 = new Trie(['dog', 'racecar', 'car']);
    assert.strictEqual(lcpTrie2.longestCommonPrefix(), '');

    const lcpTrie3 = new Trie(['prefix', 'prefixation']);
    assert.strictEqual(lcpTrie3.longestCommonPrefix(), 'prefix');

    const lcpTrieEmpty = new Trie();
    assert.strictEqual(lcpTrieEmpty.longestCommonPrefix(), '');

    // 6. Deletion, Node Count Pruning and Invariant Verification
    const delTrie = new Trie();
    delTrie.insert('test');
    delTrie.insert('testing');
    delTrie.insert('', 'root-val');
    assert.strictEqual(delTrie.delete(''), true, 'Deleting empty string key must succeed');
    assert.strictEqual(delTrie.has(''), false);
    const nodesBefore = delTrie.nodeCount;

    // Delete non-existent key
    assert.strictEqual(delTrie.delete('tes'), false);
    assert.strictEqual(delTrie.delete('nonexistent'), false);
    assert.strictEqual(delTrie.size, 2);

    // Delete leaf branch "testing"
    assert.strictEqual(delTrie.delete('testing'), true);
    assert.strictEqual(delTrie.size, 1);
    assert.strictEqual(delTrie.search('testing'), false);
    assert.strictEqual(delTrie.search('test'), true);
    assert.strictEqual(delTrie.countPrefix('test'), 1);
    assert.strictEqual(delTrie.nodeCount, nodesBefore - 3, 'Should prune exactly 3 nodes for "ing"');

    // Delete remaining key "test"
    assert.strictEqual(delTrie.delete('test'), true);
    assert.strictEqual(delTrie.size, 0);
    assert.strictEqual(delTrie.search('test'), false);
    assert.strictEqual(delTrie.nodeCount, 1, 'Should prune all nodes back to root (nodeCount = 1)');

    // 7. Iterators and Serialization
    const iterTrie = new Trie();
    iterTrie.insert('bravo', 2);
    iterTrie.insert('alpha', 1);
    iterTrie.insert('charlie', 3);

    const extractedKeys = Array.from(iterTrie.keys());
    assert.deepStrictEqual(extractedKeys, ['alpha', 'bravo', 'charlie'], 'Keys must iterate in lexicographical order');

    const extractedValues = Array.from(iterTrie.values());
    assert.deepStrictEqual(extractedValues, [1, 2, 3]);

    const extractedEntries = Array.from(iterTrie);
    assert.deepStrictEqual(extractedEntries, [['alpha', 1], ['bravo', 2], ['charlie', 3]]);

    // Serialization roundtrip
    const json = iterTrie.toJSON();
    const restoredTrie = Trie.fromJSON(json);
    assert.strictEqual(restoredTrie.size, 3);
    assert.strictEqual(restoredTrie.get('bravo'), 2);

    // Clear
    iterTrie.clear();
    assert.strictEqual(iterTrie.size, 0);
    assert.strictEqual(iterTrie.nodeCount, 1);
    assert.strictEqual(iterTrie.isEmpty, true);

    // 8. Full Multi-Byte Unicode & Surrogate Pair Verification
    const unicodeTrie = new Trie();
    unicodeTrie.insert('🚀 rocket', 10);
    unicodeTrie.insert('🚀 speed', 20);
    unicodeTrie.insert('🎯 target', 30);
    unicodeTrie.insert('日本語', 'Japanese');
    unicodeTrie.insert('日本', 'Japan');
    unicodeTrie.insert('café', 'French');
    unicodeTrie.insert('naïve', 'English');

    assert.strictEqual(unicodeTrie.search('🚀 rocket'), true);
    assert.strictEqual(unicodeTrie.get('🚀 speed'), 20);
    assert.strictEqual(unicodeTrie.countPrefix('🚀'), 2);
    assert.strictEqual(unicodeTrie.get('日本語'), 'Japanese');
    assert.strictEqual(unicodeTrie.get('日本'), 'Japan');
    assert.strictEqual(unicodeTrie.countPrefix('日'), 2);
    assert.deepStrictEqual(unicodeTrie.keysWithPrefix('🚀'), ['🚀 rocket', '🚀 speed']);

    // 9. Double-Array Contiguous Flat Buffer Compilation
    const datSource = new Trie();
    datSource.insert('abc', 1);
    datSource.insert('abd', 2);
    datSource.insert('ace', 3);
    datSource.insert('b', 4);
    datSource.insert('🚀 rocket', 5);
    datSource.insert('日本語', 6);

    const dat = datSource.toDoubleArrayTrie();
    assert.strictEqual(dat.size, 6);
    assert.ok(dat.bufferSizeBytes > 0, 'DoubleArrayTrie buffer size must be greater than 0');
    assert.strictEqual(dat.search('abc'), true);
    assert.strictEqual(dat.search('abd'), true);
    assert.strictEqual(dat.search('ace'), true);
    assert.strictEqual(dat.search('b'), true);
    assert.strictEqual(dat.search('ab'), false);
    assert.strictEqual(dat.search('z'), false);
    assert.strictEqual(dat.get('abc'), 1);
    assert.strictEqual(dat.get('b'), 4);
    assert.strictEqual(dat.startsWith('ab'), true);
    assert.strictEqual(dat.startsWith('ac'), true);
    assert.strictEqual(dat.startsWith('x'), false);
    assert.strictEqual(dat.search('🚀 rocket'), true, 'DoubleArrayTrie must find surrogate pair emoji');
    assert.strictEqual(dat.get('🚀 rocket'), 5);
    assert.strictEqual(dat.startsWith('🚀'), true);
    assert.strictEqual(dat.search('日本語'), true, 'DoubleArrayTrie must find CJK multi-byte unicode');
    assert.strictEqual(dat.get('日本語'), 6);
    assert.strictEqual(dat.startsWith('日'), true);

    // 10. Adversarial Chaos Fuzzing
    // Tier 1: Invalid argument types
    const invalidTypes = [null, undefined, 12345, true, {}, [], Symbol('sym')];
    for (const val of invalidTypes) {
        assert.throws(() => trie.insert(val), /TypeError/, `insert(${typeof val}) must throw TypeError`);
        assert.throws(() => trie.search(val), /TypeError/, `search(${typeof val}) must throw TypeError`);
        assert.throws(() => trie.get(val), /TypeError/, `get(${typeof val}) must throw TypeError`);
        assert.throws(() => trie.delete(val), /TypeError/, `delete(${typeof val}) must throw TypeError`);
        assert.throws(() => trie.startsWith(val), /TypeError/, `startsWith(${typeof val}) must throw TypeError`);
        assert.throws(() => trie.countPrefix(val), /TypeError/, `countPrefix(${typeof val}) must throw TypeError`);
        assert.throws(() => trie.keysWithPrefix(val), /TypeError/, `keysWithPrefix(${typeof val}) must throw TypeError`);
    }

    // Tier 2: Extreme Deep Strings (Iterative call-stack safety verification)
    const deepLen = 20000;
    const deepKey = 'x'.repeat(deepLen);
    const deepTrie = new Trie();
    deepTrie.insert(deepKey, 'deep-value');
    assert.strictEqual(deepTrie.search(deepKey), true, 'Must find 20,000 char key without stack overflow');
    assert.strictEqual(deepTrie.get(deepKey), 'deep-value');
    assert.strictEqual(deepTrie.startsWith('x'.repeat(10000)), true);
    assert.strictEqual(deepTrie.countPrefix('x'.repeat(10000)), 1);
    assert.strictEqual(deepTrie.delete(deepKey), true, 'Must delete 20,000 char key without stack overflow');
    assert.strictEqual(deepTrie.size, 0);
    assert.strictEqual(deepTrie.nodeCount, 1);

    // Tier 3: High-frequency churn fuzzing
    const churnTrie = new Trie();
    for (let i = 0; i < 5000; i++) {
        churnTrie.insert(`key_${i}`, i);
    }
    assert.strictEqual(churnTrie.size, 5000);
    for (let i = 0; i < 5000; i += 2) {
        churnTrie.delete(`key_${i}`);
    }
    assert.strictEqual(churnTrie.size, 2500);
    for (let i = 0; i < 5000; i++) {
        if (i % 2 === 0) {
            assert.strictEqual(churnTrie.has(`key_${i}`), false);
        } else {
            assert.strictEqual(churnTrie.has(`key_${i}`), true);
        }
    }

    // 11. RadixTrie (Compressed Patricia Trie) & FlatTrie Verification
    if (RadixTrie && FlatTrie) {
        const rt = new RadixTrie();
        rt.insert('romane', 1);
        rt.insert('romanus', 2);
        rt.insert('romulus', 3);
        rt.insert('rubens', 4);
        rt.insert('ruber', 5);
        rt.insert('rubicon', 6);
        assert.strictEqual(rt.size, 6);
        assert.strictEqual(rt.has('romane'), true);
        assert.strictEqual(rt.has('rubicon'), true);
        assert.strictEqual(rt.has('roman'), false);
        assert.strictEqual(rt.get('romanus'), 2);
        assert.strictEqual(rt.startsWith('rom'), true);
        assert.strictEqual(rt.startsWith('xyz'), false);
        const romWords = rt.findWordsWithPrefix('rom');
        assert.deepStrictEqual(romWords.sort(), ['romane', 'romanus', 'romulus']);
        assert.strictEqual(rt.delete('romane'), true);
        assert.strictEqual(rt.size, 5);
        assert.strictEqual(rt.has('romane'), false);
        assert.strictEqual(rt.has('romanus'), true);

        const ft = new FlatTrie(1000);
        ft.insert('alpha', 10);
        ft.insert('alpine', 20);
        ft.insert('beta', 30);
        assert.strictEqual(ft.has('alpha'), true);
        assert.strictEqual(ft.has('alpine'), true);
        assert.strictEqual(ft.has('alp'), false);
        assert.strictEqual(ft.get('beta'), 30);
        assert.strictEqual(ft.startsWith('alp'), true);
    }

    // 12. Longest Prefix Of Text (Lexicon / Routing)
    const routerTrie = new Trie();
    routerTrie.insert('/api', 'base');
    routerTrie.insert('/api/v1', 'v1');
    routerTrie.insert('/api/v1/users', 'users');
    routerTrie.insert('/api/v1/users/profile', 'profile');

    assert.strictEqual(routerTrie.longestPrefixOf('/api/v1/users/profile/edit'), '/api/v1/users/profile');
    assert.strictEqual(routerTrie.longestPrefixOf('/api/v1/users/12345'), '/api/v1/users');
    assert.strictEqual(routerTrie.longestPrefixOf('/api/v2/items'), '/api');
    assert.strictEqual(routerTrie.longestPrefixOf('/other'), '');

    // 13. Fuzzy Levenshtein Distance & Wildcard Search
    const searchTrie = new Trie();
    searchTrie.insert('cat', 1);
    searchTrie.insert('car', 2);
    searchTrie.insert('cart', 3);
    searchTrie.insert('card', 4);
    searchTrie.insert('cot', 5);
    searchTrie.insert('cut', 6);
    searchTrie.insert('bat', 7);
    searchTrie.insert('ball', 8);

    const fuzzyMatches = searchTrie.findFuzzy('cat', 1);
    const fuzzyWords = fuzzyMatches.map(m => m.word);
    assert.ok(fuzzyWords.includes('cat'), 'Fuzzy search must include exact match (dist 0)');
    assert.ok(fuzzyWords.includes('car'), 'Fuzzy search must find car (dist 1)');
    assert.ok(fuzzyWords.includes('cart'), 'Fuzzy search must find cart (dist 1)');
    assert.ok(fuzzyWords.includes('cot'), 'Fuzzy search must find cot (dist 1)');
    assert.ok(fuzzyWords.includes('cut'), 'Fuzzy search must find cut (dist 1)');
    assert.ok(fuzzyWords.includes('bat'), 'Fuzzy search must find bat (dist 1)');
    assert.strictEqual(fuzzyWords.includes('ball'), false, 'ball is dist > 1 from cat');

    const wildcardSingle = searchTrie.findWildcard('c?t');
    assert.deepStrictEqual(wildcardSingle.sort(), ['cat', 'cot', 'cut']);

    const wildcardStar = searchTrie.findWildcard('ca*');
    assert.deepStrictEqual(wildcardStar.sort(), ['car', 'card', 'cart', 'cat']);

    const rootModule = require('../trie');
    assert.strictEqual(typeof rootModule.Trie, 'function');
    assert.strictEqual(typeof rootModule.DoubleArrayTrie, 'function');

    // 14. Empirical Micro-Benchmarks (Throughput, Latency p50/p95/p99, Peak RSS RAM)
    const initialMem = process.memoryUsage().rss / (1024 * 1024);
    const benchTrie = new Trie();
    const benchKeys = [];
    for (let i = 0; i < 10000; i++) {
        benchKeys.push(`route:service_${i % 100}:endpoint_${i}:action`);
    }

    // Benchmark 1: Ingestion Throughput
    const t0Insert = performance.now();
    for (let i = 0; i < benchKeys.length; i++) {
        benchTrie.insert(benchKeys[i], i);
    }
    const tInsertTotal = (performance.now() - t0Insert) / 1000;
    const insertOpsSec = Math.round(benchKeys.length / (tInsertTotal || 0.0001));

    // Benchmark 2: Exact Search Throughput & Latency Distribution
    const searchIterations = 50000;
    const searchLatencies = [];
    const t0Search = performance.now();
    for (let i = 0; i < searchIterations; i++) {
        const key = benchKeys[i % benchKeys.length];
        const t0 = performance.now();
        const found = benchTrie.search(key);
        const dt = (performance.now() - t0) * 1000; // microseconds
        if (i < 5000) searchLatencies.push(dt);
        if (!found) throw new Error('Search failed in benchmark');
    }
    const tSearchTotal = (performance.now() - t0Search) / 1000;
    const searchOpsSec = Math.round(searchIterations / (tSearchTotal || 0.0001));

    searchLatencies.sort((a, b) => a - b);
    const p50 = searchLatencies[Math.floor(searchLatencies.length * 0.50)].toFixed(3);
    const p95 = searchLatencies[Math.floor(searchLatencies.length * 0.95)].toFixed(3);
    const p99 = searchLatencies[Math.floor(searchLatencies.length * 0.99)].toFixed(3);

    // Benchmark 3: Double-Array Trie (DAT) Search Throughput
    const datBench = benchTrie.toDoubleArrayTrie();
    const t0Dat = performance.now();
    for (let i = 0; i < searchIterations; i++) {
        const key = benchKeys[i % benchKeys.length];
        const found = datBench.search(key);
        if (!found) throw new Error('DAT Search failed in benchmark');
    }
    const tDatTotal = (performance.now() - t0Dat) / 1000;
    const datOpsSec = Math.round(searchIterations / (tDatTotal || 0.0001));

    const finalMem = process.memoryUsage().rss / (1024 * 1024);
    const peakMem = Math.max(initialMem, finalMem).toFixed(2);

    console.log(`  [MICRO-BENCHMARK] Insert Throughput: ${insertOpsSec.toLocaleString()} ops/sec`);
    console.log(`  [MICRO-BENCHMARK] Trie Search Throughput: ${searchOpsSec.toLocaleString()} ops/sec`);
    console.log(`  [MICRO-BENCHMARK] Search Latency: p50: ${p50} \u03BCs | p95: ${p95} \u03BCs | p99: ${p99} \u03BCs`);
    console.log(`  [MICRO-BENCHMARK] DoubleArrayTrie Throughput: ${datOpsSec.toLocaleString()} ops/sec`);
    console.log(`  [MICRO-BENCHMARK] Peak RSS RAM: ${peakMem} MB`);

    assert.ok(insertOpsSec > 50000, `Insert throughput should exceed 50k ops/sec (got ${insertOpsSec})`);
    assert.ok(searchOpsSec > 100000, `Search throughput should exceed 100k ops/sec (got ${searchOpsSec})`);
    assert.ok(datOpsSec > 200000, `DAT search throughput should exceed 200k ops/sec (got ${datOpsSec})`);
    assert.ok(parseFloat(peakMem) < 256.0, `Peak memory should be under 256MB (got ${peakMem}MB)`);

    console.log('  [PASS] All Trie unit, invariant, Unicode, chaos, and micro-benchmark tests passed.');
}

if (require.main === module) {
    runTrieTests();
}

module.exports = runTrieTests;
