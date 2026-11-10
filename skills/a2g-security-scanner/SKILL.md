---
name: a2g-security-scanner
description: >
  Static Application Security Testing (SAST) and Secret Leak Detection Auditor.
  Scans workspace for hardcoded secrets, injection vulnerabilities, unsafe deserialization,
  and path traversals. Generates structured security audit reports.
version: 1.0.0
author: A2G Engineering
---

# A2G Security Scanner Protocol

Supreme Objective: Discover vulnerabilities, exposed credentials, unsafe dynamic evaluation, and injection vectors before code reaches staging or production.

## 1. Automated Script Execution

This skill includes an automated security audit script in `scripts/scan.js`.

### CLI Invocation Syntax
```bash
node skills/a2g-security-scanner/scripts/scan.js [targetDir]
```

### Vulnerability Checks
- Hardcoded Secrets: API keys, tokens, private keys, passwords.
- Command Injection: Unsanitized input concatenation into shell execution (`exec`, `child_process`).
- Path Traversal: Unsanitized input into file path resolution without boundary checks.
- Code Injection: Use of `eval()`, `new Function()`, or dynamic script execution.
- Insecure Regex: ReDoS vulnerable patterns.

## 2. Standard Output Format
Outputs a clean Markdown `[A2G SECURITY AUDIT REPORT]` with severity triage (CRITICAL, HIGH, MEDIUM, LOW) and file line locations.
