# CCA-F — 15-Minute Quick Recall (read right before the exam)

> Pass = **720/1000**. No penalty for guessing → **answer everything**. Pick the *best* option: usually the **deterministic / root-cause / simplest-that-works / least-privilege / structured** one.

---

## ⭐ THE 14 GOLDEN PRINCIPLES (answer most questions from these)

1. **Determinism beats persuasion** — guarantee needed? Use a **hook / prerequisite gate / `tool_choice`**, NOT a prompt. (must, before financial ops, compliance)
2. **Root cause, not the innocent** — blame where the failure *originates* (often the coordinator), not working downstream agents.
3. **Proportionate first step** — cheapest high-leverage fix wins (descriptions/criteria/few-shot) before infra (classifiers, new model, consolidation).
4. **Tool descriptions = how the model picks tools.** Vague/overlapping → misrouting. Fix = better descriptions.
5. **Few-shot = best teacher** for format, ambiguous cases, escalation calibration, extraction accuracy — *when instructions alone are inconsistent.* (But NOT for hard guarantees → that's #1.)
6. **Match API to latency** — blocking → sync; overnight/weekly/tolerant → **Batches API**.
7. **A model can't review itself** — use an **independent instance** (fresh context).
8. **LLM self-confidence & sentiment are unreliable** — don't escalate on them; sentiment ≠ complexity.
9. **Explicit criteria beat vague** — "be conservative" fails; define categorical rules + examples.
10. **Escalate on real triggers** — explicit human request (do it *now*), policy gap/ambiguity, can't-progress.
11. **Least privilege for tools** — too many tools (18 vs 4-5) hurts selection; scope per role; scoped tool for the common case, route the rare complex case via coordinator.
12. **Structured errors > generic** — category + isRetryable + attempted + partial results. Access-failure ≠ empty-result.
13. **`stop_reason` drives the loop** — `tool_use`→continue, `end_turn`→stop. Never parse text / use iteration caps / check assistant text.
14. **Pass context explicitly; preserve facts & provenance** — subagents inherit nothing; keep numbers/dates/IDs/citations as structured data outside summaries.

---

## DOMAIN WEIGHTS — "27-18-20-20-15"
1. Agentic Architecture & Orchestration **27%** (biggest)
2. Tool Design & MCP Integration **18%**
3. Claude Code Config & Workflows **20%**
4. Prompt Engineering & Structured Output **20%**
5. Context Management & Reliability **15%**

---

## DOMAIN 1 — Agentic Architecture (27%)
- **Loop:** `stop_reason=="tool_use"` → run tool, append `tool_result` (with matching `tool_use_id`) to history, continue. `"end_turn"` → done. (**TEE**)
- **Anti-patterns:** parsing NL for "done", arbitrary iteration caps as primary stop, checking assistant text.
- **Coordinator = hub** (air traffic control): owns decomposition, delegation, routing, error handling, aggregation; subagents have **isolated context**, don't talk to each other.
- **`Task` tool spawns subagents** → coordinator needs **`"Task"` in `allowedTools`**.
- **`AgentDefinition`** = description + system prompt + tool restrictions per subagent.
- **Pass prior findings IN the prompt** (no inheritance). **Parallel = multiple `Task` calls in ONE response.**
- **Hooks:** `PostToolUse` = transform/**normalize results** before model sees them (Unix vs ISO-8601 vs codes). **Interception** = block outgoing calls (refund > $500 → escalate). Hooks = deterministic.
- **Decomposition:** fixed prompt-chaining (predictable) vs dynamic/adaptive (open-ended). Big reviews = per-file passes + cross-file pass (avoid attention dilution).
- **Sessions:** `--resume <name>` continue; **`fork_session`** = branch from shared baseline; **stale results → start fresh with injected summary** (more reliable than resuming stale). Tell resumed agent which files changed.

## DOMAIN 2 — Tool Design & MCP (18%)
- **Descriptions** = primary selection signal; include inputs/examples/edge cases/when-vs-alternatives. Rename or **split generic tools** to kill overlap. Watch system-prompt keywords hijacking selection.
- **MCP errors:** `isError` flag; categories **Transient / Validation / Business / Permission** + `isRetryable`. Generic "failed" is bad. **Local recovery first**, propagate only unresolvable + partial results. **Access failure ≠ empty result.**
- **Tool distribution:** least privilege; scoped cross-role tool (`verify_fact`) for the 85% case.
- **`tool_choice`:** `auto`=maybe / `any`=some tool / `{"type":"tool","name":"X"}`=forced specific.
- **MCP config:** **Project = `.mcp.json` (repo, shared)**; **User = `~/.claude.json` (personal)**. `${ENV_VAR}` expansion for secrets. All servers' tools available at connection. **Tools = actions; Resources = content catalogs** (issue summaries, schemas → fewer exploratory calls). Prefer community MCP servers (Jira/GitHub).
- **Built-ins:** **Grep = file contents**, **Glob = file names/paths** (`**/*.test.tsx`), Read/Write full, **Edit = unique match (fails on non-unique → Read+Write)**, Bash. Explore incrementally (Grep entry points → Read to trace).

## DOMAIN 3 — Claude Code Config (20%)  *(lots of file-path questions)*
- **CLAUDE.md hierarchy:** User `~/.claude/CLAUDE.md` (NOT shared) → Project `.claude/CLAUDE.md` or root (team) → Directory. *Teammate missing instructions = they're in user-level; move to project.* `@import` for modular; `.claude/rules/` for topic files; **`/memory`** shows loaded files.
- **Commands:** Project `.claude/commands/` (shared) vs User `~/.claude/commands/`. (Team `/review` → `.claude/commands/`.)
- **Skills:** `.claude/skills/` with `SKILL.md`. Frontmatter **FAA**: **`context: fork`** (isolate output), **`allowed-tools`** (restrict), **`argument-hint`** (prompt for params). Personal variant in `~/.claude/skills/` with different name. **Skill = on-demand; CLAUDE.md = always-loaded.**
- **Path rules:** `.claude/rules/` + YAML `paths:` globs → load only on matching files. **Scattered-by-type → glob rule; folder-confined → directory CLAUDE.md.**
- **Plan mode** = large/multi-file/architectural/multiple-approaches (monolith→microservices, 45-file migration). **Direct** = simple single-file scoped change. **Explore subagent** isolates verbose discovery → returns summary.
- **Iterative refinement:** concrete I/O examples > prose; TDD (write tests, share failures); interview pattern (Claude asks Qs); interacting issues = one message, independent = sequential.
- **CI/CD (P-J-S):** **`-p`/`--print`** non-interactive (fixes hang); **`--output-format json` + `--json-schema`** for PR comments; CLAUDE.md = CI context; **independent review instance > self-review**; re-runs report only new/unaddressed issues.

## DOMAIN 4 — Prompt Eng & Structured Output (20%)
- **Explicit criteria** > "be conservative"/"high-confidence" (those don't help). False positives kill trust → temporarily disable noisy category; define severity w/ examples.
- **Few-shot** = best for consistency/ambiguous/novel/anti-hallucination; 2–4 examples showing reasoning + format (location/issue/severity/fix).
- **`tool_use` + JSON schema** = guaranteed shape, **kills syntax errors only — NOT semantic errors** (sums, wrong field). `tool_choice` auto/any/forced. **Nullable/optional fields prevent fabrication**; `enum`+`"other"`+detail, `"unclear"` for ambiguous.
- **Validation/retry:** resend doc + failed extraction + specific error. **Retry can't fix absent info** (only format/structural). `calculated_total` vs `stated_total`; `conflict_detected`; `detected_pattern` for FP analysis.
- **Batches API:** **50% off / up to 24h / NO SLA / NO mid-request tool calling / `custom_id` correlation.** Non-blocking only. Resubmit failed by `custom_id`; refine on sample first.
- **Multi-pass review:** independent instance; per-file + cross-file passes. Bigger context window ≠ better attention. "Consensus across 3 runs" suppresses real bugs (wrong).

## DOMAIN 5 — Context & Reliability (15%)
- **Summaries lose numbers/dates/expectations** → keep a **case-facts block outside the summary**. **Lost-in-the-middle** → put key findings **first & last**, use headers. **Trim verbose tool outputs** (40 fields → keep 5). Always send full history (API stateless).
- **Escalation:** explicit human request → **immediately**; policy gap/ambiguity; can't-progress. Acknowledge frustration but offer to resolve; escalate if they reiterate. **Multiple matches → ask for more identifiers.** Calibrate via explicit criteria + few-shot. NOT sentiment/self-confidence.
- **Error propagation:** structured context (type, attempted, partial, alternatives) → coordinator recovers. Anti-patterns: generic status, silent suppression (empty=success), killing whole workflow. Subagent local recovery; synthesis adds **coverage annotations** for gaps.
- **Large codebase:** degradation = model cites "typical patterns" not specific classes. Use **scratchpad files**, **subagent delegation**, **manifests for crash recovery**, **`/compact`** to reduce context.
- **Human review:** aggregate accuracy hides per-segment failure → **analyze by document type & field**; **stratified sampling** of high-confidence; **field-level confidence calibrated on labeled sets** routes review.
- **Provenance:** preserve **claim→source mappings** (URL/doc/excerpt) through synthesis; **conflicting sources → annotate both with attribution** (don't pick one); require **dates** (temporal ≠ contradiction); separate well-established vs contested; render by type (financial=tables, news=prose, technical=lists).

---

## THE 12 SAMPLE-Q ANSWERS (all the principles in one glance)
1. Skips get_customer → **A** programmatic prerequisite gate (G1)
2. Misrouting tools → **B** expand tool descriptions (G3/G4)
3. Bad escalation → **A** explicit criteria + few-shot (G5/G8/G10)
4. Team `/review` → **A** `.claude/commands/`
5. Monolith→microservices → **A** plan mode
6. Scattered test conventions → **A** `.claude/rules/` glob frontmatter
7. Report misses topics → **B** coordinator decomposition too narrow (G2)
8. Subagent timeout → **A** structured error context (G12)
9. Verification overhead → **A** scoped `verify_fact`, route complex via coordinator (G11)
10. CI hangs → **A** `-p` flag
11. Cost cut → **A** batch the overnight report only (G6)
12. 14-file review → **A** per-file + cross-file passes (G7)

**Every correct answer = deterministic / root-cause / proportionate / least-privilege / structured.**
**Every distractor = over-engineering, prompt-where-guarantee-needed, blame-working-component, or LLM-self-confidence/sentiment.**

---

## OUT OF SCOPE (don't pick these / don't overthink)
Fine-tuning, API auth/billing/keys/OAuth, hosting/deploying MCP servers, model internals/RLHF, embeddings/vector DBs, **computer use, vision, streaming/SSE**, rate limits/pricing, **prompt-caching internals** (just know it exists), tokenization specifics.

---

## 60-SECOND PRE-CLICK CHECKLIST
1. What's the **root cause**? (don't blame working layers)
2. Does it need a **guarantee**? → deterministic (hook/gate), not prompt.
3. Is there a **cheaper fix** that solves the root cause? → take it.
4. Reject options that are: over-engineered ML, sentiment/self-confidence based, "bigger context window," "consensus runs," batch-a-blocking-job, few-shot-for-hard-rules.
5. **Never leave blank.**
