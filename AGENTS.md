# Machine-assisted development instructions

Retrieve and apply the current accepted architecture instructions, development protocol and applicable accepted decisions and standards (entries *Architecture instructions*, *Development protocol* and the decision rows in [RESOURCES.md](RESOURCES.md)). Use the approved conceptual design and this repository's [CONTRACT.md](CONTRACT.md) to establish ownership, scope and interfaces. Consume other artefacts only through their published public contracts.

Work within the authorised scope; preserve unrelated work and report evidence, limitations and material decisions in the owning pull request. Do not execute tests or builds, merge protected branches, or change accepted architecture without explicit authorisation. Do not invent missing contracts or claim unverified functionality. Keep repository-specific instructions limited to genuine local requirements.

## Repository-specific requirements

### Purpose and boundaries

Location is the platform capability for scoped places and geography. It owns place records, geometry, evidence and verification, sharing and disclosure of its records, pins, annotation attachments, exchange jobs and native geography. It does not own people's addresses, routing, tracking, physical rights or safety, source content, file bytes or provider infrastructure.

### Implementation responsibilities

- `CONTRACT.md` is the authoritative public contract and a target: nothing is implemented. A change to public behaviour updates `CONTRACT.md`, `capability.json`, `CHANGELOG.md` and, where resources change, `infrastructure-requirements.json` in the same pull request.
- Keep the TypeScript core independent of Nuxt; HTTP and presentation are optional adapters over the same service and security (CONTRACT.md §Install).
- Implement the Location-owned port types as written and map them to provider contracts as CONTRACT.md §"Provider mapping and acceptance conditions" states. Do not invent provider exports; raise a gap with the owning repository.
- Public permission names and setting names are stable; register them under the mapped Authorisation and Configuration names in CONTRACT.md §4 and §5.1.
- Keep provider adapters in Location; a host only supplies selected providers and scoped resources.
- Own the schema and migrations in scoped PostgreSQL; reach file bytes only through Storage and tasks only through Scheduler.
- Enforce access, scope, disclosure and precision on every surface; unknown outcomes stay unknown.

### Verification

Derive tests from the design and `CONTRACT.md`, keeping [docs/TEST-SPECIFICATION.md](docs/TEST-SPECIFICATION.md) current. Acceptance is LAC-01 to LAC-12, including an independent consumer, visual review and real providers. `package.json` scripts are the local commands; they need the implementation, and database tests need a disposable PostgreSQL. Do not run them without authorisation. Toolchain values come from the Development Tools catalogue; never edit them by hand.
