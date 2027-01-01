# Prototype security and privacy boundary

- No production medical data was collected for development. Synthetic demo only.
- The notebook stays in memory while a tab is open. Refresh clears session. No storage or network calls are implemented; CSP blocks outbound page resources. This does not promise browser/device security or secure memory erasure.
- Backups serialize a schema-validated notebook, derive a 256-bit AES key from the user passphrase using PBKDF2-SHA256 (600,000 iterations, random 16-byte salt), encrypt with AES-GCM (random 12-byte IV and version-specific authenticated data), and export a versioned envelope. Strict envelope, size, iteration and schema checks before confirmed replacement; wrong passphrase/tampering rejected. Key/phrase not intentionally persisted; garbage collection is not guaranteed zeroization.
- Backup security depends on passphrase strength and device security; no recovery and no independent audit. A compromised browser/OS or unlocked session can expose data.
- Plaintext report export, clipboard and print are explicit user actions and contain selected health entries. Alias off by default, but other user-entered fields may contain identity. Review every share. Downloaded files and printer/cloud copies are outside the tool's control.
- Import and deletion are confirmed. Scope one notebook per session; no family profiles or consent management in v0. Keep real patient records out of public issues. Establish a private disclosure process before launch.
- Release gates: actual browser/device/accessibility tests, dependency and crypto review; native app storage/key handling/backup and PHI logging review; privacy, regulatory and clinical usability review. No certification or medical/device classification asserted.
