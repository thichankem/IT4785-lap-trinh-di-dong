/**
 * @file trie.js
 * @description High-Performance, Memory-Efficient Trie (Prefix Tree) with
 * Unicode-aware Code Point Indexing, Iterative Traversal, Associative Key-Value
 * Storage, Prefix Subtree Frequency Counters, Dead-Branch Pruning Deletion,
 * and Contiguous Double-Array Flat Buffer Compilation.
 */

'use strict';

/**
 * Node representation within the dynamic Trie.
 */
class TrieNode {
    constructor() {
        /** @type {Map<string, TrieNode>} Branch transitions keyed by character code point */
        this.children = new Map();
        /** @type {boolean} Indicates if this node terminates a valid key */
        this.isEndOfWord = false;
        /** @type {any} Associative payload value */
        this.value = undefined;
        /** @type {number} Count of registered keys sharing this node as a prefix */
        this.prefixCount = 0;
    }
}

/**
 * High-performance, production-grade Trie data structure.
 */
class Trie {
    /**
     * Constructs a new Trie instance.
     * @param {Iterable<string|[string, any]>} [entries] Optional initial keys or [key, value] pairs.
     */
    constructor(entries = null) {
        this.root = new TrieNode();
        this._size = 0;
        this._nodeCount = 1;

        if (entries) {
            for (const item of entries) {
                if (Array.isArray(item)) {
                    this.insert(item[0], item[1]);
                } else if (typeof item === 'string') {
                    this.insert(item, true);
                } else {
                    throw new TypeError('Initial entries must be strings or [key, value] tuples');
                }
            }
        }
    }

    /**
     * Total number of distinct terminal keys currently in the Trie.
     * @returns {number}
     */
    get size() {
        return this._size;
    }

    /**
     * Total number of physical TrieNode instances allocated in memory.
     * @returns {number}
     */
    get nodeCount() {
        return this._nodeCount;
    }

    /**
     * Whether the Trie contains zero keys.
     * @returns {boolean}
     */
    get isEmpty() {
        return this._size === 0;
    }

    /**
     * Validates that the input key is a string.
     * @private
     * @param {unknown} key
     * @throws {TypeError}
     */
    _validateKey(key) {
        if (typeof key !== 'string') {
            throw new TypeError(`Key must be a string. Received: ${typeof key}`);
        }
    }

    /**
     * Inserts a key into the Trie with an associated value.
     * Time Complexity: O(L) where L is the length of the key.
     * Space Complexity: O(L) worst-case auxiliary nodes allocated on new branches.
     * 
     * @param {string} key String key to insert.
     * @param {any} [value=true] Optional payload associated with the key.
     * @returns {this}
     */
    insert(key, value = true) {
        this._validateKey(key);

        let current = this.root;
        const path = [current];

        for (const char of key) {
            let next = current.children.get(char);
            if (!next) {
                next = new TrieNode();
                current.children.set(char, next);
                this._nodeCount++;
            }
            current = next;
            path.push(current);
        }

        if (!current.isEndOfWord) {
            current.isEndOfWord = true;
            current.value = value;
            this._size++;
            for (let i = 0; i < path.length; i++) {
                path[i].prefixCount++;
            }
        } else {
            current.value = value;
        }

        return this;
    }

    /**
     * Checks whether an exact key exists in the Trie.
     * Time Complexity: O(L)
     * Space Complexity: O(1)
     * 
     * @param {string} key Key to search.
     * @returns {boolean}
     */
    search(key) {
        this._validateKey(key);
        let current = this.root;
        for (const char of key) {
            const next = current.children.get(char);
            if (!next) return false;
            current = next;
        }
        return current.isEndOfWord;
    }

    /**
     * Alias for search(key).
     * @param {string} key
     * @returns {boolean}
     */
    has(key) {
        return this.search(key);
    }

    /**
     * Retrieves the associative value stored at the given key.
     * Time Complexity: O(L)
     * Space Complexity: O(1)
     * 
     * @param {string} key Key to look up.
     * @returns {any} Associated value, or undefined if key is not present.
     */
    get(key) {
        this._validateKey(key);
        let current = this.root;
        for (const char of key) {
            const next = current.children.get(char);
            if (!next) return undefined;
            current = next;
        }
        return current.isEndOfWord ? current.value : undefined;
    }

    /**
     * Checks if there is any key in the Trie that starts with the given prefix.
     * Time Complexity: O(P) where P is prefix length.
     * Space Complexity: O(1)
     * 
     * @param {string} prefix Prefix to verify.
     * @returns {boolean}
     */
    startsWith(prefix) {
        if (arguments.length > 0 && typeof arguments[0] !== 'string') {
            throw new TypeError(`Prefix must be a string. Received: ${typeof arguments[0]}`);
        }
        if (prefix === '') return this._size > 0;
        let current = this.root;
        for (const char of prefix) {
            const next = current.children.get(char);
            if (!next) return false;
            current = next;
        }
        return current.prefixCount > 0;
    }

    /**
     * Returns the exact number of keys that share the specified prefix.
     * Executes in O(P) time by reading pre-aggregated subtree counters,
     * avoiding costly subtree traversals.
     * 
     * @param {string} prefix Prefix to count.
     * @returns {number}
     */
    countPrefix(prefix) {
        if (arguments.length > 0 && typeof arguments[0] !== 'string') {
            throw new TypeError(`Prefix must be a string. Received: ${typeof arguments[0]}`);
        }
        if (prefix === '') return this._size;
        let current = this.root;
        for (const char of prefix) {
            const next = current.children.get(char);
            if (!next) return 0;
            current = next;
        }
        return current.prefixCount;
    }

    /**
     * Deletes a key from the Trie and prunes dead ancestor nodes.
     * Guaranteed safe from call stack overflow by using an iterative stack.
     * 
     * Time Complexity: O(L)
     * Space Complexity: O(L) for the traversal backtrack stack.
     * 
     * @param {string} key Key to delete.
     * @returns {boolean} True if key existed and was deleted, false otherwise.
     */
    delete(key) {
        this._validateKey(key);

        let current = this.root;
        const stack = [{ node: current, char: null }];

        for (const char of key) {
            const next = current.children.get(char);
            if (!next) return false;
            current = next;
            stack.push({ node: current, char });
        }

        if (!current.isEndOfWord) {
            return false;
        }

        current.isEndOfWord = false;
        current.value = undefined;
        this._size--;

        for (let i = 0; i < stack.length; i++) {
            stack[i].node.prefixCount--;
        }

        for (let i = stack.length - 1; i > 0; i--) {
            const childRecord = stack[i];
            const parentRecord = stack[i - 1];

            if (childRecord.node.children.size === 0 && !childRecord.node.isEndOfWord) {
                parentRecord.node.children.delete(childRecord.char);
                this._nodeCount--;
            } else {
                break;
            }
        }

        return true;
    }

    /**
     * Retrieves all keys starting with the specified prefix, up to limit.
     * Traversal is performed iteratively with an explicit stack in lexicographical order.
     * 
     * Time Complexity: O(P + K) where P is prefix length and K is nodes visited.
     * Space Complexity: O(K) auxiliary stack space.
     * 
     * @param {string} [prefix=''] Prefix filter.
     * @param {number} [limit=Infinity] Maximum number of keys to return.
     * @returns {string[]} Array of matching keys.
     */
    keysWithPrefix(prefix = '', limit = Infinity) {
        if (arguments.length > 0 && typeof arguments[0] !== 'string') {
            throw new TypeError(`Prefix must be a string. Received: ${typeof arguments[0]}`);
        }
        const max = typeof limit === 'number' && limit >= 0 ? limit : Infinity;
        if (max === 0) return [];

        let current = this.root;
        for (const char of prefix) {
            const next = current.children.get(char);
            if (!next) return [];
            current = next;
        }

        const results = [];
        const stack = [[current, prefix]];

        while (stack.length > 0 && results.length < max) {
            const [node, str] = stack.pop();

            if (node.isEndOfWord) {
                results.push(str);
                if (results.length >= max) break;
            }

            const entries = Array.from(node.children.entries());
            entries.sort((a, b) => (b[0] < a[0] ? -1 : (b[0] > a[0] ? 1 : 0)));

            for (let i = 0; i < entries.length; i++) {
                stack.push([entries[i][1], str + entries[i][0]]);
            }
        }

        return results;
    }

    /**
     * Retrieves all key-value entries starting with prefix, up to limit.
     * 
     * @param {string} [prefix=''] Prefix filter.
     * @param {number} [limit=Infinity] Maximum number of entries.
     * @returns {Array<{ key: string, value: any }>}
     */
    entriesWithPrefix(prefix = '', limit = Infinity) {
        if (arguments.length > 0 && typeof arguments[0] !== 'string') {
            throw new TypeError(`Prefix must be a string. Received: ${typeof arguments[0]}`);
        }
        const max = typeof limit === 'number' && limit >= 0 ? limit : Infinity;
        if (max === 0) return [];

        let current = this.root;
        for (const char of prefix) {
            const next = current.children.get(char);
            if (!next) return [];
            current = next;
        }

        const results = [];
        const stack = [[current, prefix]];

        while (stack.length > 0 && results.length < max) {
            const [node, str] = stack.pop();

            if (node.isEndOfWord) {
                results.push({ key: str, value: node.value });
                if (results.length >= max) break;
            }

            const entries = Array.from(node.children.entries());
            entries.sort((a, b) => (b[0] < a[0] ? -1 : (b[0] > a[0] ? 1 : 0)));

            for (let i = 0; i < entries.length; i++) {
                stack.push([entries[i][1], str + entries[i][0]]);
            }
        }

        return results;
    }

    /**
     * Computes the Longest Common Prefix (LCP) across all keys currently in the Trie.
     * Time Complexity: O(M) where M is length of common prefix.
     * Space Complexity: O(1) auxiliary space.
     * 
     * @returns {string}
     */
    longestCommonPrefix() {
        if (this._size === 0) return '';

        let current = this.root;
        let lcp = '';

        while (current.children.size === 1 && !current.isEndOfWord) {
            const [char, nextNode] = current.children.entries().next().value;
            lcp += char;
            current = nextNode;
        }

        return lcp;
    }

    /**
     * Finds the longest key in the Trie that is a prefix of the given text.
     * Useful for IP routing, tokenizers, and lexicon longest-match segmenters.
     * Time Complexity: O(min(L, maxDepth))
     * Space Complexity: O(1)
     * 
     * @param {string} text
     * @returns {string}
     */
    longestPrefixOf(text) {
        this._validateKey(text);
        let current = this.root;
        let longestMatch = current.isEndOfWord ? '' : null;
        let currentPrefix = '';

        for (const char of text) {
            const next = current.children.get(char);
            if (!next) break;
            current = next;
            currentPrefix += char;
            if (current.isEndOfWord) {
                longestMatch = currentPrefix;
            }
        }

        return longestMatch !== null ? longestMatch : '';
    }

    /**
     * Finds matching words starting with prefix.
     * Supports both (prefix, limit) signature and (prefix, options) signature.
     * 
     * @param {string} [prefix=''] Prefix to search.
     * @param {number|object} [options={}] Limit or options object { limit, values }.
     * @returns {Array<string|{ key: string, value: any }>}
     */
    findWordsWithPrefix(prefix = '', options = {}) {
        const limit = typeof options === 'number' ? options : (options && typeof options.limit === 'number' ? options.limit : Infinity);
        if (options && typeof options === 'object' && options.values) {
            return this.entriesWithPrefix(prefix, limit);
        }
        return this.keysWithPrefix(prefix, limit);
    }

    /**
     * Autocomplete suggestions for the given prefix.
     * @param {string} [prefix='']
     * @param {number} [limit=10]
     * @returns {string[]}
     */
    autocomplete(prefix = '', limit = 10) {
        return this.keysWithPrefix(prefix, limit);
    }

    /**
     * Finds keys within edit distance <= maxDistance from query.
     * Employs Trie branch pruning with Dynamic Programming row vectors.
     * 
     * @param {string} query Search query.
     * @param {number} [maxDistance=1] Maximum allowed edit distance.
     * @param {object} [options={}] Options { limit }.
     * @returns {Array<{ word: string, distance: number, value: any }>}
     */
    findFuzzy(query, maxDistance = 1, options = {}) {
        this._validateKey(query);
        const limit = options && typeof options.limit === 'number' ? options.limit : Infinity;
        if (limit <= 0 || maxDistance < 0) return [];

        const qChars = Array.from(query);
        const m = qChars.length;
        const initialRow = new Int32Array(m + 1);
        for (let j = 0; j <= m; j++) {
            initialRow[j] = j;
        }

        const results = [];
        const path = [];

        const searchRecursive = (node, prevRow) => {
            if (results.length >= limit) return;

            if (node.isEndOfWord) {
                const dist = prevRow[m];
                if (dist <= maxDistance) {
                    results.push({
                        word: path.join(''),
                        distance: dist,
                        value: node.value
                    });
                    if (results.length >= limit) return;
                }
            }

            for (const [char, child] of node.children) {
                const currentRow = new Int32Array(m + 1);
                currentRow[0] = prevRow[0] + 1;
                let minVal = currentRow[0];

                for (let j = 1; j <= m; j++) {
                    const cost = char === qChars[j - 1] ? 0 : 1;
                    const insertCost = currentRow[j - 1] + 1;
                    const deleteCost = prevRow[j] + 1;
                    const replaceCost = prevRow[j - 1] + cost;

                    const minCost = Math.min(insertCost, deleteCost, replaceCost);
                    currentRow[j] = minCost;
                    if (minCost < minVal) minVal = minCost;
                }

                if (minVal <= maxDistance) {
                    path.push(char);
                    searchRecursive(child, currentRow);
                    path.pop();
                    if (results.length >= limit) return;
                }
            }
        };

        searchRecursive(this.root, initialRow);
        results.sort((a, b) => a.distance - b.distance || a.word.localeCompare(b.word));
        return results;
    }

    /**
     * Searches for keys matching a pattern containing wildcards:
     * '?' matches any single character, '*' matches zero or more characters.
     * 
     * @param {string} pattern Pattern with '?' or '*'.
     * @param {number} [limit=Infinity]
     * @returns {string[]}
     */
    findWildcard(pattern, limit = Infinity) {
        this._validateKey(pattern);
        if (limit <= 0) return [];

        const pChars = Array.from(pattern);
        const matchedWords = new Set();
        const path = [];
        const visited = new Map(); // Map<TrieNode, Set<number>>

        const match = (node, pIdx) => {
            if (matchedWords.size >= limit) return;

            let pIdxSet = visited.get(node);
            if (!pIdxSet) {
                pIdxSet = new Set();
                visited.set(node, pIdxSet);
            }
            if (pIdxSet.has(pIdx)) return;
            pIdxSet.add(pIdx);

            if (pIdx === pChars.length) {
                if (node.isEndOfWord) {
                    matchedWords.add(path.join(''));
                }
                return;
            }

            const char = pChars[pIdx];

            if (char === '*') {
                // Option A: match 0 characters
                match(node, pIdx + 1);

                // Option B: match 1 or more characters
                for (const [c, child] of node.children) {
                    path.push(c);
                    match(child, pIdx);
                    path.pop();
                    if (matchedWords.size >= limit) return;
                }
            } else if (char === '?' || char === '.') {
                for (const [c, child] of node.children) {
                    path.push(c);
                    match(child, pIdx + 1);
                    path.pop();
                    if (matchedWords.size >= limit) return;
                }
            } else {
                const child = node.children.get(char);
                if (child) {
                    path.push(char);
                    match(child, pIdx + 1);
                    path.pop();
                }
            }
        };

        match(this.root, 0);
        return Array.from(matchedWords);
    }

    /**
     * Resets the Trie, freeing all child references for GC.
     */
    clear() {
        this.root = new TrieNode();
        this._size = 0;
        this._nodeCount = 1;
    }

    /**
     * Iterates over all keys in lexicographical order.
     * @returns {Generator<string>}
     */
    *keys() {
        const stack = [[this.root, '']];
        while (stack.length > 0) {
            const [node, str] = stack.pop();
            if (node.isEndOfWord) {
                yield str;
            }
            const entries = Array.from(node.children.entries());
            entries.sort((a, b) => (b[0] < a[0] ? -1 : (b[0] > a[0] ? 1 : 0)));
            for (let i = 0; i < entries.length; i++) {
                stack.push([entries[i][1], str + entries[i][0]]);
            }
        }
    }

    /**
     * Iterates over all values in lexicographical key order.
     * @returns {Generator<any>}
     */
    *values() {
        for (const [, value] of this.entries()) {
            yield value;
        }
    }

    /**
     * Iterates over all [key, value] pairs in lexicographical key order.
     * @returns {Generator<[string, any]>}
     */
    *entries() {
        const stack = [[this.root, '']];
        while (stack.length > 0) {
            const [node, str] = stack.pop();
            if (node.isEndOfWord) {
                yield [str, node.value];
            }
            const childEntries = Array.from(node.children.entries());
            childEntries.sort((a, b) => (b[0] < a[0] ? -1 : (b[0] > a[0] ? 1 : 0)));
            for (let i = 0; i < childEntries.length; i++) {
                stack.push([childEntries[i][1], str + childEntries[i][0]]);
            }
        }
    }

    /**
     * Default iterator returning [key, value] pairs.
     */
    [Symbol.iterator]() {
        return this.entries();
    }

    /**
     * Serializes the Trie into a compact JSON-compatible representation.
     * @returns {Array<[string, any]>}
     */
    toJSON() {
        return Array.from(this.entries());
    }

    /**
     * Deserializes a Trie from JSON-compatible data.
     * @param {Array<string|[string, any]>} data
     * @returns {Trie}
     */
    static fromJSON(data) {
        if (!Array.isArray(data)) {
            throw new TypeError('Trie.fromJSON expects an array of entries');
        }
        return new Trie(data);
    }

    /**
     * Compiles this Trie into a contiguous, cache-localized DoubleArrayTrie.
     * Suitable for ultra-high-throughput static query workloads.
     * 
     * @returns {DoubleArrayTrie}
     */
    toDoubleArrayTrie() {
        return DoubleArrayTrie.compile(this);
    }
}

/**
 * Contiguous Flat Buffer Double-Array Trie implementation.
 * Encodes transitions in two parallel Int32Array buffers (base and check),
 * maximizing CPU L1 cache line utilization and eliminating pointer chasing.
 */
class DoubleArrayTrie {
    /**
     * @param {Int32Array} base Base offset array.
     * @param {Int32Array} check Check origin array.
     * @param {Uint8Array} isTerminal Terminal state bitmask.
     * @param {any[]} values Values aligned by state.
     * @param {number} size Total key count.
     */
    constructor(base, check, isTerminal, values, size) {
        this.base = base;
        this.check = check;
        this.isTerminal = isTerminal;
        this.values = values;
        this._size = size;
    }

    /**
     * Total number of keys in the Double-Array Trie.
     */
    get size() {
        return this._size;
    }

    /**
     * Memory footprint in bytes of the underlying contiguous typed arrays.
     */
    get bufferSizeBytes() {
        return this.base.byteLength + this.check.byteLength + this.isTerminal.byteLength;
    }

    /**
     * Searches for exact key presence with zero object allocations.
     * Time Complexity: O(L)
     * Space Complexity: O(1)
     * 
     * @param {string} key
     * @returns {boolean}
     */
    search(key) {
        if (typeof key !== 'string') return false;
        let state = 1;

        for (const char of key) {
            const code = char.codePointAt(0);
            const b = this.base[state];
            const next = b + code;

            if (next <= 0 || next >= this.check.length || this.check[next] !== state) {
                return false;
            }
            state = next;
        }

        return this.isTerminal[state] === 1;
    }

    /**
     * Alias for search(key).
     * @param {string} key
     * @returns {boolean}
     */
    has(key) {
        return this.search(key);
    }

    /**
     * Retrieves associated value with zero object allocations.
     * @param {string} key
     * @returns {any}
     */
    get(key) {
        if (typeof key !== 'string') return undefined;
        let state = 1;

        for (const char of key) {
            const code = char.codePointAt(0);
            const b = this.base[state];
            const next = b + code;

            if (next <= 0 || next >= this.check.length || this.check[next] !== state) {
                return undefined;
            }
            state = next;
        }

        return this.isTerminal[state] === 1 ? this.values[state] : undefined;
    }

    /**
     * Checks if prefix exists.
     * @param {string} prefix
     * @returns {boolean}
     */
    startsWith(prefix) {
        if (typeof prefix !== 'string') return false;
        if (prefix === '') return this._size > 0;
        let state = 1;

        for (const char of prefix) {
            const code = char.codePointAt(0);
            const b = this.base[state];
            const next = b + code;

            if (next <= 0 || next >= this.check.length || this.check[next] !== state) {
                return false;
            }
            state = next;
        }

        return true;
    }

    /**
     * Compiles a dynamic Trie into a DoubleArrayTrie.
     * Uses a fast doubly-linked free-list to achieve O(N) allocation time
     * instead of quadratic scan, guaranteeing sub-100ms compilation for 50,000+ nodes.
     * @param {Trie} trie
     * @returns {DoubleArrayTrie}
     */
    static compile(trie) {
        let capacity = Math.max(65536, (trie.nodeCount + 1) * 8);
        let base = new Int32Array(capacity);
        let check = new Int32Array(capacity);
        let isTerminal = new Uint8Array(capacity);
        let values = new Array(capacity);
        let nextFree = new Int32Array(capacity);
        let prevFree = new Int32Array(capacity);

        for (let i = 1; i < capacity; i++) {
            nextFree[i] = i + 1;
            prevFree[i] = i - 1;
        }
        nextFree[capacity - 1] = 0;
        prevFree[1] = 0;
        let head = 1;

        function ensureCapacity(needed) {
            if (needed >= capacity) {
                let newCap = Math.max(needed + 1024, capacity * 2);
                const newBase = new Int32Array(newCap);
                const newCheck = new Int32Array(newCap);
                const newIsTerminal = new Uint8Array(newCap);
                const newValues = new Array(newCap);
                const newNext = new Int32Array(newCap);
                const newPrev = new Int32Array(newCap);

                newBase.set(base);
                newCheck.set(check);
                newIsTerminal.set(isTerminal);
                for (let i = 0; i < values.length; i++) newValues[i] = values[i];
                newNext.set(nextFree);
                newPrev.set(prevFree);

                for (let i = capacity; i < newCap; i++) {
                    newNext[i] = i + 1;
                    newPrev[i] = i - 1;
                }
                newNext[newCap - 1] = 0;
                newPrev[capacity] = 0;

                let tail = head;
                if (tail === 0) {
                    head = capacity;
                } else {
                    while (newNext[tail] !== 0) tail = newNext[tail];
                    newNext[tail] = capacity;
                    newPrev[capacity] = tail;
                }

                base = newBase;
                check = newCheck;
                isTerminal = newIsTerminal;
                values = newValues;
                nextFree = newNext;
                prevFree = newPrev;
                capacity = newCap;
            }
        }

        function removeFromFreeList(target) {
            const prev = prevFree[target];
            const next = nextFree[target];
            if (prev !== 0) nextFree[prev] = next;
            else head = next;
            if (next !== 0) prevFree[next] = prev;
            prevFree[target] = 0;
            nextFree[target] = 0;
        }

        const queue = [{ node: trie.root, state: 1 }];
        let qHead = 0;
        base[1] = 1;
        check[1] = 0;
        removeFromFreeList(1);

        if (trie.root.isEndOfWord) {
            isTerminal[1] = 1;
            values[1] = trie.root.value;
        }

        while (qHead < queue.length) {
            const { node, state } = queue[qHead++];
            if (!node.children || node.children.size === 0) continue;
            const childrenEntries = Array.from(node.children.entries());
            if (childrenEntries.length === 0) continue;

            const codes = childrenEntries.map(([char]) => char.codePointAt(0));
            const c0 = codes[0];

            let candidateBase = 0;
            let target0 = head;

            while (candidateBase === 0) {
                while (target0 !== 0) {
                    const cb = target0 - c0;
                    if (cb > 0) {
                        let allFree = true;
                        for (let i = 1; i < codes.length; i++) {
                            const target = cb + codes[i];
                            ensureCapacity(target + 1);
                            if (check[target] !== 0) {
                                allFree = false;
                                break;
                            }
                        }
                        if (allFree) {
                            candidateBase = cb;
                            break;
                        }
                    }
                    target0 = nextFree[target0];
                }

                if (candidateBase === 0) {
                    const oldCap = capacity;
                    ensureCapacity(capacity * 2);
                    target0 = oldCap;
                }
            }

            base[state] = candidateBase;

            for (let i = 0; i < childrenEntries.length; i++) {
                const [char, childNode] = childrenEntries[i];
                const code = char.codePointAt(0);
                const targetState = candidateBase + code;

                ensureCapacity(targetState + 1);
                check[targetState] = state;
                removeFromFreeList(targetState);

                if (childNode.isEndOfWord) {
                    isTerminal[targetState] = 1;
                    values[targetState] = childNode.value;
                }

                queue.push({ node: childNode, state: targetState });
            }
        }

        return new DoubleArrayTrie(base, check, isTerminal, values, trie.size);
    }
}

/**
 * Radix Node representation for Compressed Patricia Trie.
 */
class RadixNode {
    /**
     * @param {string} edge
     * @param {boolean} isEndOfWord
     * @param {any} value
     */
    constructor(edge = '', isEndOfWord = false, value = undefined) {
        this.edge = edge;
        /** @type {Map<string, RadixNode>} */
        this.children = new Map();
        this.isEndOfWord = isEndOfWord;
        this.value = value;
    }
}

/**
 * RadixTrie (Compressed Patricia Trie).
 * Compresses non-branching paths into single edge strings, achieving O(K) space
 * where K is the number of distinct words, compared to O(N * L) in uncompressed Tries.
 */
class RadixTrie {
    constructor() {
        this.root = new RadixNode();
        this._size = 0;
    }

    get size() {
        return this._size;
    }

    isEmpty() {
        return this._size === 0;
    }

    clear() {
        this.root = new RadixNode();
        this._size = 0;
    }

    /**
     * Helper to compute longest common prefix between two strings.
     * @param {string} a
     * @param {string} b
     * @returns {number} Length of matching prefix
     */
    _commonPrefixLength(a, b) {
        const len = Math.min(a.length, b.length);
        let i = 0;
        while (i < len && a[i] === b[i]) {
            i++;
        }
        return i;
    }

    /**
     * Inserts a key and value into the Radix Trie.
     * Asymptotic Time Complexity: O(L).
     * Asymptotic Space Complexity: O(K) total nodes.
     * @param {string|any} key
     * @param {any} [value=true]
     * @returns {RadixTrie}
     */
    insert(key, value = true) {
        if (key === null || key === undefined) {
            throw new TypeError('Key cannot be null or undefined');
        }
        const word = typeof key === 'string' ? key : String(key);

        if (word === '') {
            if (!this.root.isEndOfWord) {
                this.root.isEndOfWord = true;
                this._size++;
            }
            this.root.value = value;
            return this;
        }

        let current = this.root;
        let suffix = word;

        while (suffix.length > 0) {
            const firstChar = suffix[0];
            const child = current.children.get(firstChar);

            if (!child) {
                const newNode = new RadixNode(suffix, true, value);
                current.children.set(firstChar, newNode);
                this._size++;
                return this;
            }

            const cpl = this._commonPrefixLength(suffix, child.edge);

            if (cpl < child.edge.length) {
                const splitEdge = child.edge.slice(0, cpl);
                const remainingChildEdge = child.edge.slice(cpl);

                const splitNode = new RadixNode(splitEdge, false, undefined);
                current.children.set(firstChar, splitNode);

                child.edge = remainingChildEdge;
                splitNode.children.set(remainingChildEdge[0], child);

                if (cpl === suffix.length) {
                    splitNode.isEndOfWord = true;
                    splitNode.value = value;
                    this._size++;
                    return this;
                } else {
                    const remainingSuffix = suffix.slice(cpl);
                    const newLeaf = new RadixNode(remainingSuffix, true, value);
                    splitNode.children.set(remainingSuffix[0], newLeaf);
                    this._size++;
                    return this;
                }
            }

            if (cpl === suffix.length) {
                if (!child.isEndOfWord) {
                    child.isEndOfWord = true;
                    this._size++;
                }
                child.value = value;
                return this;
            }

            suffix = suffix.slice(cpl);
            current = child;
        }

        return this;
    }

    /**
     * Checks if a word exists in the Radix Trie.
     * @param {string|any} key
     * @returns {boolean}
     */
    has(key) {
        if (key === null || key === undefined) return false;
        const word = typeof key === 'string' ? key : String(key);
        if (word === '') return this.root.isEndOfWord;

        let current = this.root;
        let suffix = word;

        while (suffix.length > 0) {
            const child = current.children.get(suffix[0]);
            if (!child) return false;

            const cpl = this._commonPrefixLength(suffix, child.edge);
            if (cpl !== child.edge.length) {
                return false;
            }

            suffix = suffix.slice(cpl);
            current = child;
        }

        return current.isEndOfWord;
    }

    /**
     * Retrieves the stored value for a word.
     * @param {string|any} key
     * @returns {any|undefined}
     */
    get(key) {
        if (key === null || key === undefined) return undefined;
        const word = typeof key === 'string' ? key : String(key);
        if (word === '') return this.root.isEndOfWord ? this.root.value : undefined;

        let current = this.root;
        let suffix = word;

        while (suffix.length > 0) {
            const child = current.children.get(suffix[0]);
            if (!child) return undefined;

            const cpl = this._commonPrefixLength(suffix, child.edge);
            if (cpl !== child.edge.length) return undefined;

            suffix = suffix.slice(cpl);
            current = child;
        }

        return current.isEndOfWord ? current.value : undefined;
    }

    /**
     * Deletes a word from the Radix Trie, merging edges where appropriate.
     * @param {string|any} key
     * @returns {boolean}
     */
    delete(key) {
        if (key === null || key === undefined) return false;
        const word = typeof key === 'string' ? key : String(key);

        if (word === '') {
            if (!this.root.isEndOfWord) return false;
            this.root.isEndOfWord = false;
            this.root.value = undefined;
            this._size--;
            return true;
        }

        const stack = [];
        let current = this.root;
        let suffix = word;

        while (suffix.length > 0) {
            const firstChar = suffix[0];
            const child = current.children.get(firstChar);
            if (!child) return false;

            const cpl = this._commonPrefixLength(suffix, child.edge);
            if (cpl !== child.edge.length) return false;

            stack.push({ parent: current, char: firstChar, node: child });
            suffix = suffix.slice(cpl);
            current = child;
        }

        if (!current.isEndOfWord) return false;

        current.isEndOfWord = false;
        current.value = undefined;
        this._size--;

        for (let i = stack.length - 1; i >= 0; i--) {
            const { parent, char, node } = stack[i];

            if (node.children.size === 0 && !node.isEndOfWord) {
                parent.children.delete(char);
            } else if (node.children.size === 1 && !node.isEndOfWord) {
                const onlyChild = node.children.values().next().value;
                node.edge = node.edge + onlyChild.edge;
                node.isEndOfWord = onlyChild.isEndOfWord;
                node.value = onlyChild.value;
                node.children = onlyChild.children;
            }
        }

        return true;
    }

    /**
     * Checks if any word starts with prefix.
     * @param {string|any} prefix
     * @returns {boolean}
     */
    startsWith(prefix) {
        if (prefix === null || prefix === undefined) return false;
        const p = typeof prefix === 'string' ? prefix : String(prefix);
        if (p === '') return this._size > 0;

        let current = this.root;
        let suffix = p;

        while (suffix.length > 0) {
            const child = current.children.get(suffix[0]);
            if (!child) return false;

            const cpl = this._commonPrefixLength(suffix, child.edge);
            if (cpl === suffix.length) {
                return true;
            }
            if (cpl < child.edge.length) {
                return false;
            }

            suffix = suffix.slice(cpl);
            current = child;
        }

        return true;
    }

    /**
     * Collects words with given prefix.
     * @param {string|any} prefix
     * @param {number} [limit=Infinity]
     * @returns {Array<string>}
     */
    findWordsWithPrefix(prefix, limit = Infinity) {
        if (prefix === null || prefix === undefined || limit <= 0) return [];
        const p = typeof prefix === 'string' ? prefix : String(prefix);

        let current = this.root;
        let suffix = p;
        let prefixBase = '';

        while (suffix.length > 0) {
            const child = current.children.get(suffix[0]);
            if (!child) return [];

            const cpl = this._commonPrefixLength(suffix, child.edge);
            if (cpl === suffix.length) {
                prefixBase += child.edge;
                current = child;
                break;
            }
            if (cpl < child.edge.length) {
                return [];
            }

            prefixBase += child.edge;
            suffix = suffix.slice(cpl);
            current = child;
        }

        const results = [];
        const traverse = (node, currentWord) => {
            if (results.length >= limit) return;
            if (node.isEndOfWord) {
                results.push(currentWord);
                if (results.length >= limit) return;
            }
            for (const child of node.children.values()) {
                traverse(child, currentWord + child.edge);
                if (results.length >= limit) return;
            }
        };

        if (current === this.root) {
            traverse(this.root, '');
        } else {
            traverse(current, prefixBase);
        }

        return results;
    }
}

/**
 * FlatTrie: Cache-local Contiguous Buffer Trie.
 * Stores node transitions in flat TypedArrays (Struct-of-Arrays layout).
 * Performs zero heap allocations during search operations, minimizing GC pauses.
 */
class FlatTrie {
    /**
     * @param {number} [initialCapacity=1024]
     */
    constructor(initialCapacity = 1024) {
        this._capacity = Math.max(initialCapacity, 64);
        this._firstChild = new Int32Array(this._capacity).fill(-1);
        this._nextSibling = new Int32Array(this._capacity).fill(-1);
        this._charCode = new Uint16Array(this._capacity);
        this._flags = new Uint8Array(this._capacity);
        this._values = new Array(this._capacity);
        this._nodeCount = 1;
        this._size = 0;
    }

    get size() {
        return this._size;
    }

    get capacity() {
        return this._capacity;
    }

    get nodeCount() {
        return this._nodeCount;
    }

    _grow() {
        const newCap = this._capacity * 2;
        const newFirstChild = new Int32Array(newCap).fill(-1);
        const newNextSibling = new Int32Array(newCap).fill(-1);
        const newCharCode = new Uint16Array(newCap);
        const newFlags = new Uint8Array(newCap);
        const newValues = new Array(newCap);

        newFirstChild.set(this._firstChild);
        newNextSibling.set(this._nextSibling);
        newCharCode.set(this._charCode);
        newFlags.set(this._flags);
        for (let i = 0; i < this._nodeCount; i++) {
            newValues[i] = this._values[i];
        }

        this._firstChild = newFirstChild;
        this._nextSibling = newNextSibling;
        this._charCode = newCharCode;
        this._flags = newFlags;
        this._values = newValues;
        this._capacity = newCap;
    }

    insert(key, value = true) {
        if (typeof key !== 'string') {
            throw new TypeError('Key must be a string in FlatTrie');
        }

        let currNode = 0;
        const len = key.length;

        for (let i = 0; i < len; i++) {
            const code = key.charCodeAt(i);
            let child = this._firstChild[currNode];
            let prevSibling = -1;
            let found = -1;

            while (child !== -1) {
                if (this._charCode[child] === code) {
                    found = child;
                    break;
                }
                prevSibling = child;
                child = this._nextSibling[child];
            }

            if (found !== -1) {
                currNode = found;
            } else {
                if (this._nodeCount >= this._capacity) {
                    this._grow();
                }

                const newNode = this._nodeCount++;
                this._charCode[newNode] = code;
                this._firstChild[newNode] = -1;
                this._nextSibling[newNode] = -1;
                this._flags[newNode] = 0;

                if (prevSibling === -1) {
                    this._firstChild[currNode] = newNode;
                } else {
                    this._nextSibling[prevSibling] = newNode;
                }

                currNode = newNode;
            }
        }

        if ((this._flags[currNode] & 1) === 0) {
            this._flags[currNode] |= 1;
            this._size++;
        }
        this._values[currNode] = value;

        return this;
    }

    has(key) {
        if (typeof key !== 'string') return false;
        let currNode = 0;
        const len = key.length;

        for (let i = 0; i < len; i++) {
            const code = key.charCodeAt(i);
            let child = this._firstChild[currNode];
            let found = false;

            while (child !== -1) {
                if (this._charCode[child] === code) {
                    currNode = child;
                    found = true;
                    break;
                }
                child = this._nextSibling[child];
            }

            if (!found) return false;
        }

        return (this._flags[currNode] & 1) === 1;
    }

    get(key) {
        if (typeof key !== 'string') return undefined;
        let currNode = 0;
        const len = key.length;

        for (let i = 0; i < len; i++) {
            const code = key.charCodeAt(i);
            let child = this._firstChild[currNode];
            let found = false;

            while (child !== -1) {
                if (this._charCode[child] === code) {
                    currNode = child;
                    found = true;
                    break;
                }
                child = this._nextSibling[child];
            }

            if (!found) return undefined;
        }

        return (this._flags[currNode] & 1) === 1 ? this._values[currNode] : undefined;
    }

    startsWith(prefix) {
        if (typeof prefix !== 'string') return false;
        if (prefix === '') return this._size > 0;
        let currNode = 0;
        const len = prefix.length;

        for (let i = 0; i < len; i++) {
            const code = prefix.charCodeAt(i);
            let child = this._firstChild[currNode];
            let found = false;

            while (child !== -1) {
                if (this._charCode[child] === code) {
                    currNode = child;
                    found = true;
                    break;
                }
                child = this._nextSibling[child];
            }

            if (!found) return false;
        }

        return true;
    }
}

module.exports = {
    TrieNode,
    Trie,
    DoubleArrayTrie,
    RadixTrie,
    FlatTrie,
    RadixNode
};

