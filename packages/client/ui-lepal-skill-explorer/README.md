---
description: "Provide the LePal Skill Explorer package and its bundled skill-creator."
kind: "package-reference"
---

# @deepseek-ai/dsh-client-ui-lepal-skill-explorer

English | [中文](README.zh.md)

## Summary

This package owns the LePal Skill Explorer host half, the bundled skills it ships, and the read-only browser panel. It registers `skill-creator` through `ctx.skills`, serves grouped skill metadata and bodies over authenticated read-only routes, and mounts a Skills list with search and detail view in LePal Web and Desktop.

## Table of Contents

- [Use this package](#use-this-package)
- [Understand the implementation](#understand-the-implementation)
- [Further Exploration](#further-exploration)
- [Model Experience](#model-experience)
- [Known Limitations and Deferred Work](#known-limitations-and-deferred-work)
- [Dev Note](#dev-note)

-----

<a id="use-this-package"></a>
## Use this package

The shipped LePal compositions mount this package. It requires no configuration.

### When to choose it

Choose it when a LePal build should expose the bundled `skill-creator` skill and the native Skill Explorer panel. The package is additive: it does not replace the upstream skill registry or filesystem provider.

### Minimal configuration

The package has no configuration fields.

-----

<a id="understand-the-implementation"></a>
## Understand the implementation

<details>
<summary>Implementation internals — click to expand</summary>

The host half registers a `SkillProvider` at `BUNDLED_SKILL_RANK`. It reads `skills/skill-creator/SKILL.md`, removes the YAML frontmatter, and exposes the body as the `skill-creator` definition. The file and its Apache-2.0 license and NOTICE are shipped under `skills/`. Two exact Web routes list grouped skills and read one trusted path; both pass through Connection admission. The browser half registers the sidebar row and the keyed center page, then renders the grouped list and selected body. Write operations remain in C3.

</details>

-----

<a id="further-exploration"></a>
## Further Exploration

- [Skills subsystem](../../../docs/subsystems/skills.md) — provider registry and skill loading.
- [skill-filesystem](../../skill/skill-filesystem/README.md) — the filesystem provider this package complements.
- [Skill Explorer plan](../../../LEPAL_P1_PLAN.md) — P1 UI, import, and file-operation scope.

-----

<a id="model-experience"></a>
## Model Experience

Indirectly, through `dsh-tool-skill`, which renders this package's bundled `skill-creator` catalog entry and selected instruction body to the model.

#### KV Cache effect

The `skill-creator` name and description enter the skill catalog whenever the package is mounted. Loading its body changes the request prefix at the tool-skill insertion point. Editing the skill body does not change the catalog entry until its description changes.

## Known Limitations and Deferred Work

<a id="known-limitations-and-deferred-work"></a>


The C2 package is intentionally read-only; these are staged constraints, not hidden behavior.

- **Read-only panel** — create, edit, import, and trash routes arrive in P1-C3.
- **Registry plus local roots** — the list merges the Host registry with project and user skill roots; custom provider roots use the registry path only.
- **Only one bundled skill** — `skill-reviewer` is added after the creator content is reviewed.
- **Python helpers are optional** — `package_skill.py` and `aggregate_benchmark.py` use only the Python standard library; the skill still works without Python.
- **Apache-2.0 asset** — `skills/skill-creator` remains under its upstream license; the package itself is MIT.

<a id="dev-note"></a>
### Dev Note

The bundled skill is an adaptation, not a vendored copy. See `skills/skill-creator/NOTICE` for the source and modifications.
