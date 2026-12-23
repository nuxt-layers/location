# Changelog

## 2026-12-23

- Replaced the File Library port with a package dependency on File Library contract 1: removed `FileLibraryPort` and the `fileLibrary` binding, added attachment validation (§5.3) and `rulesRevision` on attachments. Attachment uploads are refused until the approved media types are recorded. No production implementation or release.

## 2026-12-16

- Established the Location target public contract, capability, infrastructure and toolchain declarations, and repository guidance. No production implementation or release introduced.
