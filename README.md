# Location

Location provides scoped, reusable references to places and geography: a place register, versioned geometry, evidence and verification, geographical queries, controlled sharing, resource pins, annotation attachments and GIS exchange. It is a framework-independent TypeScript core with an optional Nuxt workspace and HTTP adapter. Native operation needs no commercial mapping service.

It does not hold people's addresses, plan routes, track positions, or decide a venue's safety, suitability or capacity.

## Status

**Target contract 1.0.0 only.** This repository holds the public contract, declarations, test specification and prepared tests. There is no implementation, package release or runtime export, and nothing has been verified. The package cannot yet be installed and used.

## Integration

- [CONTRACT.md](CONTRACT.md): installation, composition, settings, providers, typed operations, HTTP routes, events, permissions, screens and verification. It is sufficient to build a consumer or a test double.
- [capability.json](capability.json): provided interfaces and dependencies.
- [infrastructure-requirements.json](infrastructure-requirements.json): the PostgreSQL database and file byte storage a host must provide.

The core needs authenticated callers, standing and access decisions, qualified time, configuration, evidence, messaging, scheduling and file providers; CONTRACT.md lists them with their failure behaviour and the providers that do not yet publish a usable facet.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md), [AGENTS.md](AGENTS.md), [RESOURCES.md](RESOURCES.md), [CHANGELOG.md](CHANGELOG.md), [SECURITY.md](SECURITY.md) and [docs/TEST-SPECIFICATION.md](docs/TEST-SPECIFICATION.md).
