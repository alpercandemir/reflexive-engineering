# Preparing the free Agensi skill pack

The three skills live in [the canonical skills directory](../../.agents/skills/). Keep the playbook and local installation instructions independent of marketplace availability.

## Build

From the repository root, use Node.js 22+ and the system `zip` utility (Info-ZIP).

```sh
make verify
node scripts/build-agensi-pack.mjs
unzip -t .reflexive/scratch/agensi-pack/reflexive-engineering.zip
```

Upload only `reflexive-engineering.zip`. The builder selects the three skill definitions and their resources, extracts a concise five-stage playbook from the site sources and includes the worked plan and Starter Kit. Shared files are accessible when an agent loads one skill at a time. The builder replaces the external playbook metadata in the packaged copies and leaves local skill definitions untouched.

The scripts run independently from temporary files. The builder reports total size above the [20 KB logic guideline](https://www.agensi.io/docs/packaging). It preserves the exact helper code, including comments and data. Review any platform warning before publishing.

## Submission

Use the heading and sections in [listing.md](listing.md) for the corresponding fields. Check name availability in the [submission form](https://www.agensi.io/docs/submit-on-the-website). Keep the buyer-facing text free of outbound links.

| Field | Suggested value |
| --- | --- |
| Format and price | Skill pack, free |
| Primary category | Code Quality & Review |
| Other categories | Agents & Orchestration, DevOps & Cloud |
| Tags | AI coding agents, repository audit, AGENTS.md, CI, code review, verification, drift detection |
| Use cases | Audit a service, plan adoption for a legacy module, resume approved setup |
| Permissions | Match the actual file, shell and Git access described in the listing. Review the detected permissions before submitting. |
| Optional Agensi tools | None required |

Use the project mark at 512 × 512. Lead with the actual audit and scan. Follow with the repository memory illustration, independent verification comparison, handbook overview and escalation ladder. The report images summarize selected JSON fields from the [reference run](../skills/guide.md#a-local-run-on-the-reference-service). The example adoption plan is illustrative.

## Check delivery

1. Before submission, inspect the archive. Confirm the three skill names, bundled references and template paths. Run each extracted helper from a temporary directory against a disposable checkout.
2. After publication, connect a repository-capable agent through Agensi. Confirm the free pack loads by name. Run doctor against a clean checkout and compare the repository status before and after.
3. Ask init for a plan. Confirm only the plan changed and approval is pending. Ask setup to apply it without approval and confirm it stops. Approve one independent step, then confirm only the approved files and plan changed.
4. Test resuming with a conflicting edit. Check that affected work pauses, verification results are recorded and the helper files are removed.
5. Once delivery works, link the verified listing next to local installation in the README and [guide](../skills/guide.md#optional-agensi-access). Keep the GitHub source links and update the listing’s local-run qualification only if you have new evidence.
