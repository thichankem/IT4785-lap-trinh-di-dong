---
name: a2g-speed-benchmark
description: >
  High-Precision Empirical Micro-Benchmarking & SLA Performance Auditor.
  Measures Throughput (ops/sec), Latency percentiles (p50, p95, p99), and Peak RSS RAM.
  Generates verified SLA compliance tables adhering to Zero-Hallucination Gatekeeper standards.
version: 1.0.0
author: A2G Engineering
---

# A2G Speed Benchmark & Empirical SLA Performance Protocol

Supreme Objective: Quantify real host performance under empirical load. Provide mathematically exact latency distribution percentiles (p50, p95, p99), throughput operations per second, and peak Resident Set Size (RSS) memory consumption.

## 1. Automated Script Execution

This skill includes an automated benchmarking script in `scripts/benchmark.js`.

### CLI Invocation Syntax
```bash
node skills/a2g-speed-benchmark/scripts/benchmark.js [options]
```

### Options
- `--iterations=<N>`: Total benchmark iterations (default: 500).
- `--target="<command>"`: Host command or expression to benchmark.
- `--sla-throughput=<N>`: Minimum acceptable throughput in ops/sec (default: 100).
- `--sla-p50=<ms>`: Maximum median latency bound in ms (default: 10.0).
- `--sla-p95=<ms>`: Maximum 95th percentile latency in ms (default: 25.0).
- `--sla-p99=<ms>`: Maximum 99th percentile worst-case latency in ms (default: 50.0).
- `--sla-ram=<MB>`: Maximum allowable Peak RSS RAM in MB (default: 256.0).

## 2. Gatekeeper Compliant Markdown Report

When executed, the benchmark generates structured empirical output matching the exact 6 evidence criteria required for milestone sign-off.
