# Resources

The external documents this repository relies on. Other documents name these entries instead of linking outside the repository (ADR-0010). *Normative* entries bind the implementation; *Informative* entries do not.

## Governing architecture

Normative. Links follow the latest accepted revision on each default branch; no revision or release is pinned.

| Entry | Governs | Verified reference |
|---|---|---|
| Architecture instructions | Machine-assisted development entry point | [AGENTS.md](https://github.com/nuxt-layers/architecture/blob/master/AGENTS.md) |
| Development protocol | Development method and acceptance gates | [CONTRIBUTING.md](https://github.com/nuxt-layers/architecture/blob/master/CONTRIBUTING.md) |
| Architectural authority | Precedence of architecture documents | [README.md](https://github.com/nuxt-layers/architecture/blob/master/README.md) |
| Location conceptual design | Purpose, boundaries, requirements and interfaces of Location | [capability-record.md](https://github.com/nuxt-layers/architecture/blob/master/docs/capabilities/location/capability-record.md) |
| Location descriptor | Classification, interfaces and dependencies | [artefact.json](https://github.com/nuxt-layers/architecture/blob/master/docs/capabilities/location/artefact.json) |
| Declaration schemas | Manifest, infrastructure and toolchain shapes | [README.md](https://github.com/nuxt-layers/architecture/blob/master/schemas/README.md) |
| Architecture standard | Structure and dependencies | [architecture-standard.md](https://github.com/nuxt-layers/architecture/blob/master/docs/standards/architecture-standard.md) |
| Capability standard | Capability publication and declarations | [capability-standard.md](https://github.com/nuxt-layers/architecture/blob/master/docs/standards/capability-standard.md) |
| Composition standard | Composition and contracts | [composition-standard.md](https://github.com/nuxt-layers/architecture/blob/master/docs/standards/composition-standard.md) |
| Engineering standard | Test specification and verification | [engineering-standard.md](https://github.com/nuxt-layers/architecture/blob/master/docs/standards/engineering-standard.md) |
| TypeScript package standard | Framework-independent package | [typescript-package-standard.md](https://github.com/nuxt-layers/architecture/blob/master/docs/standards/typescript-package-standard.md) |
| Nuxt layer standard | Optional Nuxt adapter | [nuxt-layer-standard.md](https://github.com/nuxt-layers/architecture/blob/master/docs/standards/nuxt-layer-standard.md) |
| Presentation standard | Screens, themes and accessibility | [presentation-standard.md](https://github.com/nuxt-layers/architecture/blob/master/docs/standards/presentation-standard.md) |
| Identity and access standard | Callers, permissions and assurance | [identity-and-access-standard.md](https://github.com/nuxt-layers/architecture/blob/master/docs/standards/identity-and-access-standard.md) |
| Security standard | Security controls | [security-standard.md](https://github.com/nuxt-layers/architecture/blob/master/docs/standards/security-standard.md) |
| Privacy standard | Personal data | [privacy-standard.md](https://github.com/nuxt-layers/architecture/blob/master/docs/standards/privacy-standard.md) |
| Information architecture | Information ownership | [information.md](https://github.com/nuxt-layers/architecture/blob/master/docs/architecture/information.md) |
| Persistence architecture | Owned persistence | [persistence.md](https://github.com/nuxt-layers/architecture/blob/master/docs/architecture/persistence.md) |
| Installation architecture | Installation and tenancy | [installation-architecture.md](https://github.com/nuxt-layers/architecture/blob/master/docs/architecture/installation-architecture.md) |
| ADR-0001 | Capability repositories | [ADR-0001-capability-repositories-and-composition-shells.md](https://github.com/nuxt-layers/architecture/blob/master/docs/decisions/ADR-0001-capability-repositories-and-composition-shells.md) |
| ADR-0002 | Persistence and owned schemas | [ADR-0002-composition-supplied-persistence-and-capability-owned-schemas.md](https://github.com/nuxt-layers/architecture/blob/master/docs/decisions/ADR-0002-composition-supplied-persistence-and-capability-owned-schemas.md) |
| ADR-0006 | Data store security | [ADR-0006-polyglot-persistence-and-data-store-security.md](https://github.com/nuxt-layers/architecture/blob/master/docs/decisions/ADR-0006-polyglot-persistence-and-data-store-security.md) |
| ADR-0008 | Independent delivery | [ADR-0008-independent-layer-delivery.md](https://github.com/nuxt-layers/architecture/blob/master/docs/decisions/ADR-0008-independent-layer-delivery.md) |
| ADR-0009 | Headless layers | [ADR-0009-headless-capability-layers.md](https://github.com/nuxt-layers/architecture/blob/master/docs/decisions/ADR-0009-headless-capability-layers.md) |
| ADR-0010 | Documentation rules | [ADR-0010-documentation-style.md](https://github.com/nuxt-layers/architecture/blob/master/docs/decisions/ADR-0010-documentation-style.md) |
| ADR-0011 | Help and internationalisation | [ADR-0011-content-rich-text-help-and-internationalisation.md](https://github.com/nuxt-layers/architecture/blob/master/docs/decisions/ADR-0011-content-rich-text-help-and-internationalisation.md) |
| ADR-0012 | Composition, contract and dependencies | [ADR-0012-trivial-composition.md](https://github.com/nuxt-layers/architecture/blob/master/docs/decisions/ADR-0012-trivial-composition.md) |
| ADR-0013 | Toolchain | [ADR-0013-development-toolchain-baseline.md](https://github.com/nuxt-layers/architecture/blob/master/docs/decisions/ADR-0013-development-toolchain-baseline.md) |
| ADR-0016 | Specialisation and composition | [ADR-0016-controlled-layer-specialisation-and-composition.md](https://github.com/nuxt-layers/architecture/blob/master/docs/decisions/ADR-0016-controlled-layer-specialisation-and-composition.md) |
| ADR-0017 | Tenant hierarchy | [ADR-0017-tenant-hierarchy-and-accountable-digital-control.md](https://github.com/nuxt-layers/architecture/blob/master/docs/decisions/ADR-0017-tenant-hierarchy-and-accountable-digital-control.md) |
| ADR-0018 | Policy and entitlements | [ADR-0018-policy-governance-and-commercial-entitlements.md](https://github.com/nuxt-layers/architecture/blob/master/docs/decisions/ADR-0018-policy-governance-and-commercial-entitlements.md) |
| ADR-0019 | Framework independence | [ADR-0019-framework-independent-software-architecture.md](https://github.com/nuxt-layers/architecture/blob/master/docs/decisions/ADR-0019-framework-independent-software-architecture.md) |
| ADR-0020 | Cryptographic agility | [ADR-0020-cryptographic-agility-and-long-term-security.md](https://github.com/nuxt-layers/architecture/blob/master/docs/decisions/ADR-0020-cryptographic-agility-and-long-term-security.md) |
| ADR-0021 | Machine-assisted development | [ADR-0021-outcome-directed-machine-assisted-development.md](https://github.com/nuxt-layers/architecture/blob/master/docs/decisions/ADR-0021-outcome-directed-machine-assisted-development.md) |
| ADR-0022 | Cohesive domains | [ADR-0022-cohesive-domain-architecture-and-shared-information.md](https://github.com/nuxt-layers/architecture/blob/master/docs/decisions/ADR-0022-cohesive-domain-architecture-and-shared-information.md) |

## Provider contracts

Normative for the interfaces CONTRACT.md §"Host passes" requires of each provider; reviewed on 24 December 2026. A link is a published document, not evidence that the provider is implemented or accepted. Where no accepted facet exists, CONTRACT.md says so.

| Entry | Governs | Verified reference |
|---|---|---|
| authentication contract | Caller and assurance | [CONTRACT.md](https://github.com/nuxt-layers/authentication/blob/master/CONTRACT.md) |
| identity contract | Standing and scope | [CONTRACT.md](https://github.com/nuxt-layers/identity/blob/master/CONTRACT.md) |
| authorisation contract | Permissions and decisions | [CONTRACT.md](https://github.com/nuxt-layers/authorisation/blob/master/CONTRACT.md) |
| clock contract | Qualified time | [CONTRACT.md](https://github.com/nuxt-layers/clock/blob/master/CONTRACT.md) |
| uuid-generator contract | Identifiers | [CONTRACT.md](https://github.com/nuxt-layers/uuid-generator/blob/master/CONTRACT.md) |
| cryptographic contract | Digests | [CONTRACT.md](https://github.com/nuxt-layers/cryptographic/blob/master/CONTRACT.md) |
| error-normalisation contract | Safe errors | [CONTRACT.md](https://github.com/nuxt-layers/error-normalisation/blob/master/CONTRACT.md) |
| configuration contract | Settings | [CONTRACT.md](https://github.com/nuxt-layers/configuration/blob/master/CONTRACT.md) |
| audit contract | Evidence intake | [CONTRACT.md](https://github.com/nuxt-layers/audit/blob/master/CONTRACT.md) |
| logging contract | Diagnostic intake | [CONTRACT.md](https://github.com/nuxt-layers/logging/blob/master/CONTRACT.md) |
| message-queue contract | Event handoff | [CONTRACT.md](https://github.com/nuxt-layers/message-queue/blob/master/CONTRACT.md) |
| scheduler contract | Task execution | [CONTRACT.md](https://github.com/nuxt-layers/scheduler/blob/master/CONTRACT.md) |
| storage contract | File bytes | [CONTRACT.md](https://github.com/nuxt-layers/storage/blob/master/CONTRACT.md) |
| file-library contract | Attachment validation | [CONTRACT.md](https://github.com/nuxt-layers/file-library/blob/master/CONTRACT.md) |
| content-security contract | Content eligibility | [CONTRACT.md](https://github.com/nuxt-layers/content-security/blob/master/CONTRACT.md) |
| policy contract | Policy evaluation | [CONTRACT.md](https://github.com/nuxt-layers/policy/blob/master/CONTRACT.md) |
| privacy contract | Disclosure and retention | [CONTRACT.md](https://github.com/nuxt-layers/privacy/blob/master/CONTRACT.md) |
| legal-compliance contract | Qualified constraints | [CONTRACT.md](https://github.com/nuxt-layers/legal-compliance/blob/master/CONTRACT.md) |
| caching contract | Public cache | [CONTRACT.md](https://github.com/nuxt-layers/caching/blob/master/CONTRACT.md) |
| observability contract | Signals | [CONTRACT.md](https://github.com/nuxt-layers/observability/blob/master/CONTRACT.md) |
| localisation contract | Translation | [CONTRACT.md](https://github.com/nuxt-layers/localisation/blob/master/CONTRACT.md) |
| ui contract | Components | [CONTRACT.md](https://github.com/nuxt-layers/ui/blob/master/CONTRACT.md) |
| theme-manager contract | Theme | [CONTRACT.md](https://github.com/nuxt-layers/theme-manager/blob/master/CONTRACT.md) |
| help contract | Contextual help | [CONTRACT.md](https://github.com/nuxt-layers/help/blob/master/CONTRACT.md) |
| publisher contract | Source-owned publication boundary | [CONTRACT.md](https://github.com/nuxt-layers/publisher/blob/master/CONTRACT.md) |

Workflow, Integrations and Subscription publish no facet for Location yet; their conceptual designs in the architecture repository govern until they do.

## Infrastructure

Normative for the resources in `infrastructure-requirements.json`.

| Entry | Governs | Verified reference |
|---|---|---|
| Infrastructure contract | Provider-independent resources | [CONTRACT.md](https://github.com/nuxt-layers/infrastructure/blob/master/CONTRACT.md) |
| Infrastructure catalogue | Available resource kinds | [infrastructure.json](https://github.com/nuxt-layers/infrastructure/blob/master/infrastructure.json) |
| Desktop consumer discovery | Local development consumption | [infrastructure-consumer.json](https://github.com/nuxt-layers/infrastructure/blob/master/desktop/contracts/infrastructure-consumer.json) |

## Shared repository resources

| Entry | Provides | Verified reference |
|---|---|---|
| Shared repository resources | `CONTRIBUTING.md`, `SECURITY.md`, `CLAUDE.md`, the common `AGENTS.md` text, `.gitignore`, `.editorconfig`, `.gitattributes`, `.node-version`, `.npmrc` and the toolchain catalogue | [docs](https://github.com/nuxt-layers-test/development-tools/tree/master/docs) |

## Domain specifications

Normative where CONTRACT.md invokes them. External editions were not re-verified for this revision. The ISO geographic information standards and UK geographic identifiers named in CONTRACT.md inform modelling only.

| Entry | Governs | Verified reference |
|---|---|---|
| RFC 7946 | GeoJSON | [RFC 7946](https://www.rfc-editor.org/rfc/rfc7946) |
| RFC 9457 | Problem details | [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457) |
| OGC GeoPackage | GIS exchange | [GeoPackage](https://www.ogc.org/standard/geopackage/) |
| OGC API Features | Optional read API | [OGC API Features](https://ogcapi.ogc.org/features/) |
| WCAG 2.2 | Accessibility, level AA | [WCAG 2.2](https://www.w3.org/TR/WCAG22/) |
