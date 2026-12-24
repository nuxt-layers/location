# Changelog

## 2026-12-24

Contract and documentation only; target 1.0.0 public names, types and routes are unchanged. No production implementation or release.

- Reconciled required providers with their published contracts: Identity 2, Authorisation 5, Configuration 2 and Storage 2, and recorded versions for further providers now publishing contracts.
- Added the Authorisation permission registration mapping (§4) and the Configuration registration keys (§5.1), which leave Location's permission and setting names unchanged.
- Defined the task interval format and the adapter mapping for each provider.
- Linked governing resources at their default branches; added `SECURITY.md` and `CLAUDE.md` from the shared resources; expanded `README.md` and `AGENTS.md`.

## 2026-12-23

- Replaced the File Library port with a package dependency on File Library contract 1: removed `FileLibraryPort` and the `fileLibrary` binding, added attachment validation (§5.3) and `rulesRevision` on attachments. Attachment uploads are refused until the approved media types are recorded. No production implementation or release.

## 2026-12-16

- Established the Location target public contract, capability, infrastructure and toolchain declarations, and repository guidance. No production implementation or release introduced.
