# Claude Certified Architect – Foundations (CCA-F)
## The Complete Study Guide — Learn It, Understand It, Remember It

> **Your goal:** 95%+. Passing is 720/1000. This guide teaches you not just *facts* but the **judgment patterns** the exam rewards. Master the "Golden Principles" section and you can answer most questions even on topics you half-remember.

---

## 0. How this exam actually works (read this first)

| Fact | Detail | Why it matters |
|---|---|---|
| Level | ~301, technical, "applied judgment" | They test *tradeoffs*, not trivia |
| Format | Multiple choice, **1 correct + 3 distractors** | Distractors are plausible — you pick the *best*, not the only defensible one |
| Questions | Scenario-based. **4 of 6 scenarios** shown, randomly | Learn all 6 scenarios cold |
| Scoring | 100–1000 scaled, **pass = 720** | ~72% raw-equivalent; aim higher |
| Guessing | No penalty | **Never leave blank** |
| Source | Claude Code, Agent SDK, Claude API, MCP | Four pillars |

**Domain weights — memorize this (mnemonic: "27-18-20-20-15" → "A Tool Configures Prompts in Context"):**

| # | Domain | Weight | One-line essence |
|---|---|---|---|
| 1 | **A**gentic Architecture & Orchestration | **27%** | Loops, coordinators, subagents, hooks, handoffs |
| 2 | **T**ool Design & MCP Integration | **18%** | Tool descriptions, MCP errors, tool distribution, config |
| 3 | **C**laude Code Configuration & Workflows | **20%** | CLAUDE.md, rules, commands, skills, plan mode, CI/CD |
| 4 | **P**rompt Engineering & Structured Output | **20%** | Explicit criteria, few-shot, JSON tool_use, validation, batch |
| 5 | **C**ontext Management & Reliability | **15%** | Context preservation, escalation, error propagation, provenance |

Domain 1 is the biggest. The 6 scenarios all lean on Domains 1, 2, and 5.

---

## 1. ⭐ THE GOLDEN PRINCIPLES (the heart of the exam)

Almost every question is a disguised application of one of these. If you internalize these **decision heuristics**, you will out-perform pure memorization. I've named each so you can recall them under pressure.

### G1 — "Determinism beats persuasion" (the #1 principle)
**When a business rule MUST hold, enforce it in code — not in a prompt.**
- Prompts (system prompt, few-shot) = **probabilistic**, non-zero failure rate.
- Hooks / prerequisite gates / `tool_choice` = **deterministic**, guaranteed.
- Trigger words in the question: *"must," "before any financial operation," "guaranteed," "compliance," "verify identity," "block refunds over $X."*
- **Answer:** programmatic enforcement (a `PreToolUse`/interception hook or a prerequisite gate), NOT "improve the system prompt" or "add few-shot examples."
- *Sample Q1 proves this:* agent skips `get_customer` 12% of the time → answer is a **programmatic prerequisite that blocks `lookup_order`/`process_refund` until `get_customer` returns a verified ID**, not prompt tweaks.

### G2 — "Fix the root cause, don't blame the innocent"
When something fails, find *where* the failure actually originates.
- *Sample Q7:* research report misses music/writing/film. Logs show the **coordinator** decomposed the topic into only visual-arts subtasks. The subagents did their jobs perfectly. → Root cause = **coordinator's narrow decomposition**, not the search/analysis/synthesis agents.
- Distractors love to blame downstream components that are working correctly.

### G3 — "Proportionate first step: cheapest high-leverage fix wins"
The exam asks for the *most effective first step*. Prefer the simple, targeted fix before adding infrastructure.
- Improve **tool descriptions** before building a routing classifier.
- Add **explicit criteria / few-shot** before training a separate ML model.
- Over-engineered options (custom classifier, new model tier, consolidating tools) are usually **wrong** when a low-effort fix addresses the root cause.
- *Sample Q2:* minimal tool descriptions cause misrouting → **expand the descriptions** (low effort, high leverage), not few-shot, not a routing layer, not tool consolidation.

### G4 — "Tool descriptions are how the model chooses tools"
The description is the **primary** selection mechanism. Vague/overlapping descriptions = misrouting. To fix selection: write clear, differentiated descriptions (inputs, examples, edge cases, when-to-use-vs-alternatives).

### G5 — "Few-shot is the format/judgment teacher"
Few-shot examples are the **most effective** technique for: consistent output format, handling ambiguous cases, escalation calibration, reducing extraction hallucination, and reducing false positives — *when detailed instructions alone produce inconsistent results.* (But few-shot does NOT fix a deterministic-compliance requirement — that's G1.)

### G6 — "Match the API to the latency requirement"
- **Blocking / pre-merge / user-waiting** → synchronous API.
- **Non-blocking / overnight / weekly / latency-tolerant** → **Message Batches API** (50% cheaper, up to 24h, no SLA).
- *Sample Q11:* batch the overnight tech-debt report; keep pre-merge checks synchronous. Never batch a blocking check.

### G7 — "A model can't reliably review itself"
The generator retains its own reasoning context, so it won't question its own decisions. An **independent instance** (fresh context) catches more issues than self-review or extended thinking.

### G8 — "LLM self-reported confidence and sentiment are unreliable signals"
- Self-reported confidence (1–10) is **poorly calibrated** — the agent is already over-confident on the hard cases.
- **Sentiment ≠ complexity.** Don't escalate on frustration; escalate on the right *triggers* (see G10).
- For escalation calibration → use **explicit criteria + few-shot** (G5), not confidence scores or sentiment.

### G9 — "Explicit criteria beat vague instructions"
"Be conservative" / "only report high-confidence findings" do **not** improve precision. Define *categorical* criteria: which issues to report (bugs, security) vs skip (minor style), with concrete examples per severity level.

### G10 — "Escalate on real triggers"
Escalate when: (a) customer **explicitly asks** for a human (do it *immediately*, don't investigate first), (b) **policy is ambiguous/silent** on the request, or (c) the agent **can't make meaningful progress**. Acknowledge frustration but offer to resolve if it's within capability; escalate only if they reiterate.

### G11 — "Least privilege for tools"
Give each agent only the tools its role needs. Too many tools (e.g., 18 vs 4–5) **degrades selection reliability**. Agents misuse out-of-role tools (a synthesis agent shouldn't do web search by default). For an 85%-common simple need, give a **scoped** tool (e.g., `verify_fact`); route the rare complex 15% through the coordinator.

### G12 — "Structured errors over generic failures"
Return `errorCategory` (transient / validation / business / permission), `isRetryable`, what-was-attempted, partial results, and alternatives. Generic "operation failed" / "search unavailable" hides the context the agent (or coordinator) needs to recover. Distinguish **access failures** (retry?) from **valid empty results** (success, no matches).

### G13 — "stop_reason drives the loop — nothing else"
Continue while `stop_reason == "tool_use"`; stop on `"end_turn"`. **Anti-patterns:** parsing natural-language signals, arbitrary iteration caps as the *primary* stop, or checking for assistant text as a "done" signal.

### G14 — "Pass context explicitly; preserve facts and provenance"
Subagents have **isolated context** — they inherit nothing automatically. Put everything they need in the prompt. Keep numbers/dates/IDs/citations as **structured data outside summaries** (summaries destroy precision and attribution).

> **Cheat for any "which is best?" question:** prefer the option that is (1) deterministic when correctness is required, (2) addresses the *actual* root cause, (3) is the simplest fix that does so, and (4) follows least-privilege / explicit-criteria / structured-data. Distrust options that add ML infrastructure, blame working components, rely on LLM self-confidence, or use prompts where guarantees are needed.

---

## 2. DOMAIN 1 — Agentic Architecture & Orchestration (27%)

This is the largest domain. It is about *how agents loop, how coordinators delegate, and how you guarantee correct behavior.*

### 2.1 The agentic loop (Task 1.1)
**The mental model:** an agent is a `while` loop around the Claude API.

```
loop:
  response = claude(messages)
  if response.stop_reason == "end_turn":   # Claude is done talking
      return final answer
  if response.stop_reason == "tool_use":   # Claude wants a tool
      append assistant message (incl. tool_use blocks) to history
      execute the requested tool(s)
      append tool_result(s) as a user message
      continue
```
- **Tool results are appended to conversation history** so the model reasons about the next step with the new info. Each `tool_result` must carry the matching `tool_use_id`.
- **Model-driven** decisions (Claude picks the next tool from context) vs **pre-configured** decision trees. The agentic loop is model-driven; that flexibility is the point.

**🧠 Memory hook — "TEE":** **T**ool_use → keep going; **E**nd_turn → exit; results go in as the **E**vidence for the next turn.

**Exam traps (anti-patterns you must reject):**
- ❌ Stopping by parsing natural-language ("if the reply says 'done'…").
- ❌ Using an arbitrary iteration cap (`max 5 loops`) as the *primary* stopping mechanism (a cap is a safety backstop, not the control logic).
- ❌ Checking for assistant text content as a completion indicator.
- ✅ The ONLY correct control signal is `stop_reason`.

### 2.2 Coordinator–subagent orchestration (Task 1.2)
**Architecture = hub-and-spoke.** The **coordinator** is the hub: it owns task decomposition, delegation, all inter-subagent communication, error handling, result aggregation, and decides *which* subagents to invoke based on query complexity. Subagents are spokes; they never talk to each other directly.

Key facts:
- **Subagents have isolated context** — they do NOT inherit the coordinator's conversation history. (This is tested repeatedly.)
- A good coordinator **dynamically selects** subagents instead of always running the full pipeline.
- **Partition scope** across subagents to avoid duplication (distinct subtopics or source types each).
- **Iterative refinement:** coordinator evaluates synthesis output for *gaps*, re-delegates targeted queries, re-invokes synthesis until coverage is sufficient.
- **Route everything through the coordinator** for observability + consistent error handling.
- ⚠️ **Risk:** overly narrow decomposition by the coordinator → incomplete coverage of broad topics (this is Q7's root cause).

**🧠 Memory hook — coordinator = "air traffic control":** every plane (subagent) talks only to the tower; the tower decides who flies, catches problems, and assembles the picture.

### 2.3 Subagent invocation & context passing (Task 1.3)
- **The `Task` tool spawns subagents.** A coordinator **must** have `"Task"` in its `allowedTools` to delegate. (Memorize: *no `Task` in allowedTools → no delegation.*)
- **`AgentDefinition`** configures each subagent type: description, system prompt, tool restrictions.
- **Pass complete prior findings directly in the subagent's prompt** (e.g., feed web-search results + doc-analysis into the synthesis subagent). Nothing is inherited.
- Use **structured data** to separate content from metadata (URLs, doc names, page numbers) so attribution survives the handoff.
- **Parallel subagents** = emit **multiple `Task` calls in a single coordinator response** (not across separate turns). This is how you get latency wins.
- Write coordinator prompts that specify **goals + quality criteria**, not rigid step-by-step procedures (lets subagents adapt).

**🧠 Memory hook — "BYO context":** subagents Bring nothing; You Own putting context in the prompt. Parallel = many Tasks in *one breath* (one response).

### 2.4 Multi-step workflows: enforcement & handoff (Task 1.4)
- **Programmatic enforcement (hooks, prerequisite gates) vs prompt-based guidance.** When deterministic compliance is required (identity check before financial ops), prompts alone have a non-zero failure rate → use enforcement. **(This is G1.)**
- Implement **prerequisite gates**: block `process_refund` until `get_customer` has returned a verified ID.
- **Decompose multi-concern requests** into distinct items, investigate each (in parallel, shared context), then synthesize one unified resolution.
- **Structured handoff to humans:** when escalating, compile customer ID, root cause, refund amount, recommended action — because the human has **no access to the conversation transcript**.

### 2.5 Agent SDK hooks (Task 1.5)
Hooks intercept the agent's tool activity for **deterministic** guarantees.
- **`PostToolUse` hook** = intercepts tool **results** for transformation *before the model sees them*. Classic use: **normalize heterogeneous data** (Unix timestamps vs ISO-8601 vs numeric status codes from different MCP tools) into one format.
- **Tool-call interception hook** = intercepts **outgoing** tool calls to enforce compliance (e.g., block refunds > $500 and redirect to human escalation).
- Choose hooks over prompts whenever business rules require *guaranteed* compliance. **(G1 again.)**

**🧠 Memory hook:** **Post**ToolUse = clean the data coming **back** (normalize). **Pre/interception** = guard the action going **out** (block). "Post = polish results; intercept = police actions."

### 2.6 Task decomposition strategies (Task 1.6)
| Pattern | Use when | Example |
|---|---|---|
| **Fixed sequential pipeline (prompt chaining)** | Predictable, multi-aspect work | Analyze each file individually → then a cross-file integration pass |
| **Dynamic / adaptive decomposition** | Open-ended investigation; subtasks depend on what you find | "Add comprehensive tests to legacy code": map structure → find high-impact areas → prioritized plan that adapts |

- Split large code reviews into **per-file local passes + one cross-file integration pass** to avoid **attention dilution**. (This is also Q12.)

### 2.7 Session state: resume & fork (Task 1.7)
- **`--resume <session-name>`** continues a specific named prior conversation.
- **`fork_session`** creates **independent branches from a shared baseline** — to explore divergent approaches (e.g., compare two refactoring strategies from one codebase analysis).
- **Resume vs fresh start:** resume when prior context is *mostly valid*; start fresh with an **injected structured summary** when prior tool results are **stale** (e.g., files changed). Starting fresh-with-summary is *more reliable than resuming with stale tool results.*
- After code changes, **tell the resumed agent what files changed** for targeted re-analysis (don't make it re-explore everything).

**🧠 Memory hook — "Resume = remember, Fork = branch, Fresh = reset":** stale results → reset with a summary.

---

## 3. DOMAIN 2 — Tool Design & MCP Integration (18%)

This domain = *make the model pick the right tool, handle failures well, and wire up MCP.*

### 3.1 Effective tool interfaces (Task 2.1)
- **Tool descriptions are the primary tool-selection mechanism.** (G4) Minimal descriptions → unreliable selection among similar tools.
- A good description includes: **input formats, example queries, edge cases, boundaries (when to use vs similar tools).**
- Overlapping descriptions cause **misrouting** (`analyze_content` vs `analyze_document` with near-identical text).
- **System-prompt keywords can hijack tool selection** — keyword-sensitive instructions create unintended tool associations that override good descriptions. Audit the system prompt too.
- Fixes: rewrite descriptions to differentiate; **rename** overlapping tools (`analyze_content` → `extract_web_results`); **split a generic tool** into purpose-specific ones (`analyze_document` → `extract_data_points`, `summarize_content`, `verify_claim_against_source`).

### 3.2 Structured MCP error responses (Task 2.2)
- **MCP `isError` flag** communicates tool failure back to the agent.
- Classify errors: **transient** (timeout, service down) / **validation** (bad input) / **business** (policy violation) / **permission**.
- Return structured metadata: `errorCategory`, `isRetryable` (bool), human-readable description. Generic "Operation failed" prevents good recovery decisions. (G12)
- `retriable: false` + a customer-friendly explanation for business-rule violations.
- **Local recovery first:** subagents resolve transient failures themselves; only propagate to the coordinator what they *can't* fix — with partial results + what was attempted.
- **Access failure ≠ empty result.** A timeout needs a retry decision; "0 matches" is a *successful* query. Don't conflate them.

**🧠 Memory hook — "T-V-B-P + R":** Transient, Validation, Business, Permission, plus **R**etryable flag. "The Very Best Practice: Report (the category)."

### 3.3 Tool distribution & tool_choice (Task 2.3)
- **Too many tools degrade selection** (18 instead of 4–5 = decision overload). (G11)
- Agents misuse out-of-specialization tools. **Scope tools to role.**
- Give **scoped cross-role tools** only for high-frequency needs (synthesis agent gets a narrow `verify_fact`); route complex cases through the coordinator. (Q9)
- Replace generic with constrained tools (`fetch_url` → `load_document` that validates document URLs).
- **`tool_choice` options:**
  - `"auto"` — model may use a tool or just reply with text (default).
  - `"any"` — model **must** call *some* tool (guarantees a tool call, not which one).
  - `{"type":"tool","name":"X"}` — **forced**: must call that specific tool.
- Use forced selection to guarantee a tool runs **first** (e.g., `extract_metadata` before enrichment), then continue in follow-up turns. Use `"any"` to guarantee structured output rather than chatter.

**🧠 Memory hook — tool_choice ladder:** *auto = maybe; any = some tool; tool = that tool.*

### 3.4 MCP server config in Claude Code (Task 2.4)
| Scope | File | Use for |
|---|---|---|
| **Project** | `.mcp.json` (in repo) | Shared team tooling — committed to version control |
| **User** | `~/.claude.json` | Personal/experimental servers — not shared |

- **Environment variable expansion** in `.mcp.json` (e.g., `${GITHUB_TOKEN}`) → credentials without committing secrets.
- **All configured MCP servers' tools are discovered at connection time** and available simultaneously.
- **MCP resources** = expose **content catalogs** (issue summaries, doc hierarchies, DB schemas) so the agent *sees* what data exists without burning exploratory tool calls.
- **Tools = actions; Resources = readable content/catalogs.** (Memorize this split — it appears in "tool vs resource" questions.)
- Enhance MCP tool descriptions so the agent doesn't fall back to built-ins (e.g., prefers a capable MCP search over `Grep`).
- Prefer **existing community MCP servers** (Jira, GitHub) over custom ones; build custom only for team-specific workflows.

**🧠 Memory hook — "Project = shared, User = yours":** `.mcp.json` rides in the repo (everyone gets it); `~/.claude.json` stays home. Tools *do*, Resources *show*.

### 3.5 Built-in tools (Task 2.5)
| Tool | Purpose |
|---|---|
| **Grep** | Search file **contents** (function names, error strings, imports) |
| **Glob** | Match file **paths/names** by pattern (`**/*.test.tsx`) |
| **Read** | Load full file contents |
| **Write** | Write a full file |
| **Edit** | Targeted change via **unique** text match |
| **Bash** | Run shell commands |

- **When `Edit` fails on a non-unique match → fall back to `Read` + `Write`.**
- **Build understanding incrementally:** Grep to find entry points → Read to follow imports/trace flows. Don't read every file upfront (context blowup).
- Trace usage across wrappers: find all exported names, then Grep each across the codebase.

**🧠 Memory hook — "Grep = inside, Glob = names":** *Grep reads what's in the file; Glob matches what the file is called.* Edit needs a unique anchor — no anchor, use Read+Write.

---

## 4. DOMAIN 3 — Claude Code Configuration & Workflows (20%)

This is the "Claude Code power-user" domain: memory files, rules, commands, skills, plan mode, CI/CD. Lots of **file-path** questions — know exactly where things live.

### 4.1 CLAUDE.md hierarchy (Task 3.1)
| Level | Location | Scope |
|---|---|---|
| **User** | `~/.claude/CLAUDE.md` | Only that user — **NOT shared via version control** |
| **Project** | `.claude/CLAUDE.md` or root `CLAUDE.md` | Whole team via the repo |
| **Directory** | `CLAUDE.md` in a subdirectory | That folder's files |

- **Classic trap:** a new teammate doesn't get instructions → they were put in **user-level** (`~/.claude/`) instead of **project-level**. Fix: move to project-level (committed). (This is Q4's sibling logic.)
- **`@import` syntax** references external files → keep CLAUDE.md modular (import the standards file relevant to each package).
- **`.claude/rules/`** directory holds topic-specific rule files (e.g., `testing.md`, `api-conventions.md`) — an alternative to one giant CLAUDE.md.
- **`/memory` command** shows which memory files are loaded — use it to diagnose inconsistent behavior.

### 4.2 Slash commands & skills (Task 3.2)
| Thing | Project (shared) | User (personal) |
|---|---|---|
| **Slash commands** | `.claude/commands/` | `~/.claude/commands/` |
| **Skills** | `.claude/skills/` (with `SKILL.md`) | `~/.claude/skills/` |

- *Sample Q4:* a team-wide `/review` command → **`.claude/commands/`** in the repo (version-controlled). NOT `~/.claude/commands/` (personal), NOT CLAUDE.md, NOT a fictional `config.json`.
- **`SKILL.md` frontmatter options to memorize:**
  - **`context: fork`** — run the skill in an **isolated sub-agent context** so its (often verbose) output doesn't pollute the main conversation.
  - **`allowed-tools`** — restrict which tools the skill may use (e.g., limit to file writes to prevent destructive actions).
  - **`argument-hint`** — prompt the developer for required parameters when they invoke the skill without args.
- **Personal skill customization:** make a variant in `~/.claude/skills/` with a **different name** so you don't affect teammates.
- **Skill vs CLAUDE.md:** Skills = **on-demand**, task-specific, loaded when invoked/relevant. CLAUDE.md = **always-loaded** universal standards.

**🧠 Memory hook — "FAA" for SKILL.md frontmatter:** **F**ork (isolate context), **A**llowed-tools (restrict), **A**rgument-hint (prompt for params).

### 4.3 Path-specific rules (Task 3.3)
- **`.claude/rules/` files with YAML frontmatter `paths:` globs** → conventions load **only when editing matching files** (saves context/tokens).
- **Why globs beat directory CLAUDE.md:** when files of a type are **spread across many directories** (e.g., `Button.test.tsx` next to every component), a glob like `**/*.test.tsx` catches them all; a directory-bound CLAUDE.md can't.
- *Sample Q6:* tests scattered across the codebase, want auto-applied conventions by file type → **`.claude/rules/` with glob frontmatter** (A). NOT inference-based root CLAUDE.md, NOT skills (need manual invocation / not deterministic), NOT per-directory CLAUDE.md (can't span dirs).

**🧠 Memory hook:** *"Scattered by type → glob rule. Confined to a folder → directory CLAUDE.md."*

### 4.4 Plan mode vs direct execution (Task 3.4)
| Use **Plan mode** when… | Use **Direct execution** when… |
|---|---|
| Large-scale changes, **many files** | Simple, well-scoped, single change |
| Multiple valid approaches | Clear scope, one obvious path |
| **Architectural** decisions | E.g., add one validation check to one function |
| Multi-file modifications (e.g., monolith→microservices, lib migration affecting 45+ files) | Single-file bug fix with a clear stack trace |

- Plan mode = safe exploration + design **before** committing changes → prevents costly rework.
- **Combine:** plan mode to investigate, then direct execution to implement the plan.
- **Explore subagent:** isolates verbose discovery output and returns a **summary** → preserves main-conversation context during multi-phase work.
- *Sample Q5:* monolith → microservices, dozens of files, service-boundary decisions → **Plan mode** (A). The complexity is *already stated*, so don't "start direct and switch later" (D).

### 4.5 Iterative refinement (Task 3.5)
- **Concrete input/output examples** are the most effective way to communicate a transformation when prose is interpreted inconsistently. (2–3 examples.)
- **Test-driven iteration:** write the test suite first, then iterate by **sharing test failures**.
- **Interview pattern:** have Claude **ask questions** to surface considerations (cache invalidation, failure modes) before implementing in an unfamiliar domain.
- **One message vs sequential:** put **interacting** problems in a single detailed message; fix **independent** problems sequentially.

### 4.6 Claude Code in CI/CD (Task 3.6)
- **`-p` / `--print`** = non-interactive mode. *Sample Q10:* the CI job hangs waiting for input → add **`-p`**. (NOT a fictional `CLAUDE_HEADLESS` env var, NOT `--batch`, NOT `< /dev/null`.)
- **`--output-format json` + `--json-schema`** = machine-parseable structured findings for posting as inline PR comments.
- **CLAUDE.md** provides CI context (testing standards, fixtures, review criteria).
- **Session isolation:** the *same* session that generated code is **worse** at reviewing its own changes than an **independent** review instance. (G7)
- Re-running reviews after new commits: include prior findings + instruct Claude to report **only new/unaddressed** issues (avoid duplicate comments).
- Give existing test files as context so test-gen doesn't duplicate covered scenarios.

**🧠 Memory hook — CI flags "P-J-S":** **`-p`** (print/non-interactive) → **`--output-format json`** → **`--json-schema`** (enforce shape).

---

## 5. DOMAIN 4 — Prompt Engineering & Structured Output (20%)

This domain = *precision, consistency, guaranteed structure, validation, and batch economics.*

### 5.1 Explicit criteria to cut false positives (Task 4.1)
- **Explicit > vague.** "Flag a comment only when claimed behavior contradicts actual code behavior" ≫ "check comments are accurate."
- "Be conservative" / "only high-confidence" **don't** improve precision. (G9)
- **False positives erode trust:** one noisy category undermines confidence in the accurate ones. Tactic: **temporarily disable** a high-false-positive category while you improve its prompt.
- Define **severity criteria with concrete code examples** per level.

### 5.2 Few-shot prompting (Task 4.2)
- Few-shot = **most effective** for consistent, actionable output when instructions alone are inconsistent. (G5)
- Great for: **ambiguous-case handling**, generalizing judgment to **novel** patterns, reducing **extraction hallucination**, demonstrating **output format** (location, issue, severity, suggested fix).
- Use **2–4 targeted examples** that show the *reasoning* for choosing one action over plausible alternatives, and distinguish acceptable patterns from genuine issues (cuts false positives while still generalizing).

### 5.3 Structured output via tool_use + JSON schema (Task 4.3)
- **`tool_use` with a JSON schema is the most reliable way to get schema-compliant output** — it eliminates JSON *syntax* errors.
- ⚠️ But it does **NOT** prevent **semantic** errors (line items not summing to total, value in wrong field). Strict schema ≠ correct content.
- `tool_choice`: `"auto"` (may return text) / `"any"` (must call some tool) / forced `{"type":"tool","name":"extract_metadata"}` (specific tool first).
- **Schema design:**
  - Make fields **optional/nullable** when the source may lack them → prevents the model **fabricating** values to satisfy `required`.
  - **`enum` + `"other"` + detail string** for extensible categories; add `"unclear"` for ambiguous cases.
  - Include **format-normalization rules** in the prompt alongside the strict schema for messy source formatting.

**🧠 Memory hook — "schema kills syntax, not sense":** tool_use guarantees valid JSON shape, never correct meaning. Nullable fields stop hallucinated values.

### 5.4 Validation, retry, feedback loops (Task 4.4)
- **Retry-with-error-feedback:** on failure, send back the original document + the failed extraction + the **specific validation error** for self-correction.
- ⚠️ **Retry is useless when the info is simply absent** from the source. Retry fixes *format/structural* errors, not *missing data*.
- **Semantic validation** (values don't sum, wrong field) vs **syntax errors** (already eliminated by tool_use).
- Design self-correcting flows: extract `calculated_total` alongside `stated_total` to flag discrepancies; add a `conflict_detected` boolean.
- Add a **`detected_pattern`** field to findings → lets you analyze false-positive patterns when devs dismiss findings.

### 5.5 Batch processing (Task 4.5)
- **Message Batches API:** **50% cost savings**, up to **24-hour** window, **no latency SLA**.
- ✅ For non-blocking/latency-tolerant (overnight reports, weekly audits, nightly test-gen).
- ❌ Not for blocking workflows (pre-merge checks). (G6)
- ⚠️ **Batch does NOT support multi-turn tool calling within a single request** (can't execute tools mid-request). (Tested fact!)
- **`custom_id`** correlates request/response pairs → resubmit only failed docs (identified by `custom_id`), e.g., chunk oversized ones.
- Calc submission frequency from SLA (e.g., 4-hour windows → 30-hour SLA with 24h processing).
- Refine prompts on a **sample set** before batching large volumes (maximize first-pass success).

**🧠 Memory hook — "Batch = 50/24/no-SLA/no-tools/custom_id":** half price, 24h, no guarantee, no mid-request tools, correlate by custom_id.

### 5.6 Multi-instance & multi-pass review (Task 4.6)
- **Self-review is weak** (G7): the generator retains reasoning context and won't question itself. Use a **second independent instance**.
- **Multi-pass:** per-file local passes + a separate cross-file integration pass → avoids **attention dilution** and contradictory findings. (Q12: bigger context window does NOT fix attention quality; "consensus across 3 runs" *suppresses* real intermittent bugs.)
- Verification passes can have the model **self-report confidence per finding** for calibrated routing (note: confidence is for routing, not for the model to auto-decide escalation — G8).

---

## 6. DOMAIN 5 — Context Management & Reliability (15%)

Smallest weight but it underpins every scenario. Theme: *don't lose critical info; degrade gracefully; preserve provenance; escalate wisely.*

### 6.1 Preserve critical info across long interactions (Task 5.1)
- **Progressive summarization destroys precision** — numbers, %, dates, customer-stated expectations get blurred into vague prose. Keep them as **structured facts**.
- **"Lost in the middle":** models reliably use the **beginning and end** of long inputs; **middle** content gets dropped. → Put **key findings first**, use explicit **section headers**.
- **Tool results bloat context** disproportionately (40+ fields per order lookup when 5 matter). → **Trim verbose tool outputs to relevant fields** before they accumulate.
- Extract transactional facts into a persistent **"case facts" block** included in *every* prompt, **outside** the summarized history.
- Always pass **complete conversation history** in subsequent API requests (the API is stateless) to keep coherence.
- Make upstream agents return **structured data** (key facts, citations, relevance scores) not verbose reasoning chains, when downstream agents have tight context budgets.

**🧠 Memory hook — "FAB-MT":** **F**irst-and-last placement (lost-in-middle), **A**bstract-summaries-lose-numbers, **B**lock of case facts outside summary, **M**iddle gets dropped, **T**rim tool outputs.

### 6.2 Escalation & ambiguity resolution (Task 5.2)
- **Escalation triggers:** explicit human request, **policy gap/ambiguity** (not just "complex"), inability to progress. (G10)
- **Honor explicit "I want a human" immediately** — don't investigate first.
- Acknowledge frustration but **offer resolution** if within capability; escalate only if the customer **reiterates**.
- **Sentiment ≠ complexity; self-reported confidence is poorly calibrated** → don't use either as the escalation trigger. (G8)
- **Multiple customer matches → ask for more identifiers**, don't pick heuristically.
- Calibrate escalate-vs-resolve with **explicit criteria + few-shot** (Q3 answer = A).

### 6.3 Error propagation across multi-agent systems (Task 5.3)
- Return **structured error context**: failure type, attempted query, partial results, alternatives → coordinator makes smart recovery choices. (Q8 = A.)
- **Access failure vs valid empty result** — don't conflate.
- **Anti-patterns:** generic "search unavailable" (hides context), **silently suppressing** errors as success, **terminating the whole workflow** on one failure.
- Subagents do **local recovery** for transient issues; propagate only the unresolvable, with what-was-attempted + partial results.
- Synthesis output should carry **coverage annotations** (which findings are well-supported vs which areas have gaps from unavailable sources).

### 6.4 Context in large codebase exploration (Task 5.4)
- **Context degradation in long sessions:** the model starts giving inconsistent answers and referencing **"typical patterns"** instead of the specific classes it found earlier. (Red-flag phrase on the exam.)
- **Scratchpad files** persist key findings across context boundaries; reference them later.
- **Subagent delegation** isolates verbose exploration while the main agent keeps high-level coordination.
- **Crash recovery:** each agent exports state to a known location (a **manifest**); coordinator loads it on resume and injects into prompts.
- **`/compact`** reduces context usage during long exploration when context fills with discovery output.
- Summarize phase-N findings before spawning phase-(N+1) subagents; inject the summary as their initial context.

### 6.5 Human review & confidence calibration (Task 5.5)
- **Aggregate accuracy hides per-segment failure** (97% overall can mask a bad document type/field). → **Analyze accuracy by document type and field** before automating.
- **Stratified random sampling** of high-confidence extractions → ongoing error-rate measurement + catch novel error patterns.
- **Field-level confidence scores calibrated on labeled validation sets** → route review attention; send low-confidence/ambiguous/contradictory docs to humans.

### 6.6 Provenance & uncertainty in multi-source synthesis (Task 5.6)
- **Source attribution dies in summarization** unless you preserve **claim-source mappings** (URL, doc name, excerpt) through synthesis.
- **Conflicting credible sources → annotate the conflict with attribution**, don't arbitrarily pick one value.
- **Temporal data:** require **publication/collection dates** in structured outputs so time differences aren't misread as contradictions.
- Structure reports to separate **well-established** vs **contested** findings, preserving original characterizations.
- **Render by content type:** financial → tables, news → prose, technical → structured lists. Don't flatten everything into one uniform format.

**🧠 Memory hook — "Cite, Date, Don't-pick":** keep claim→source, stamp dates, annotate conflicts instead of choosing.

---

## 7. The 6 scenarios, decoded

Learn the *shape* of each — questions are framed inside these.

1. **Customer Support Resolution Agent** (Agent SDK + custom MCP tools `get_customer`, `lookup_order`, `process_refund`, `escalate_to_human`; target 80%+ first-contact). → Tests: prerequisite gates (G1), tool descriptions (G4), escalation (G10), structured handoff, multi-concern decomposition. *Domains 1, 2, 5.*
2. **Code Generation with Claude Code** (slash commands, CLAUDE.md, plan vs direct). → Tests: file locations, plan mode, rules. *Domains 3, 5.*
3. **Multi-Agent Research System** (coordinator → web-search / doc-analysis / synthesis / report subagents; cited reports). → Tests: decomposition coverage (G2), `Task`+`allowedTools`, parallel Tasks, scoped `verify_fact` (G11), error propagation (G12), provenance. *Domains 1, 2, 5.*
4. **Developer Productivity** (Agent SDK; built-in Read/Write/Bash/Grep/Glob + MCP). → Tests: built-in tool selection, MCP integration, incremental exploration. *Domains 2, 3, 1.*
5. **Claude Code for CI/CD** (automated reviews, test-gen, PR feedback; minimize false positives). → Tests: `-p`, `--output-format json`/`--json-schema`, independent review (G7), explicit criteria (G9), batch-vs-sync (G6). *Domains 3, 4.*
6. **Structured Data Extraction** (extract from unstructured docs, JSON-schema validation, high accuracy, edge cases). → Tests: tool_use schemas, nullable fields, validation-retry, batch, confidence routing. *Domains 4, 5.*

---

## 8. All 12 sample questions — answers + the principle each teaches

| Q | Topic | Answer | Principle | Why the distractors lose |
|---|---|---|---|---|
| 1 | Agent skips `get_customer` | **A** (programmatic prerequisite gate) | G1 deterministic | B/C are probabilistic prompts; D fixes availability, not ordering |
| 2 | Misroutes between similar tools | **B** (expand tool descriptions) | G3+G4 | A adds tokens w/o root fix; C over-engineered; D more effort than a "first step" |
| 3 | 55% resolution, bad escalation | **A** (explicit criteria + few-shot) | G5+G8+G10 | B self-confidence uncalibrated; C over-engineered ML; D sentiment≠complexity |
| 4 | Team-wide `/review` command | **A** (`.claude/commands/`) | Project scope | B personal; C CLAUDE.md isn't commands; D config.json doesn't exist |
| 5 | Monolith → microservices | **A** (plan mode) | 3.4 | complexity already stated; B/C/D risk rework or assume structure |
| 6 | Test conventions scattered | **A** (`.claude/rules/` glob frontmatter) | 3.3 | B inference unreliable; C needs manual invoke; D dir-bound can't span |
| 7 | Report misses 3 industries | **B** (coordinator decomposition too narrow) | G2 root cause | A/C/D blame correctly-working downstream agents |
| 8 | Subagent timeout propagation | **A** (structured error context) | G12 | B generic hides context; C suppresses; D kills whole workflow |
| 9 | Synthesis verification overhead | **A** (scoped `verify_fact`, route complex via coordinator) | G11 least privilege | B blocking batch; C over-provisions; D speculative caching |
| 10 | CI hangs on input | **A** (`-p` flag) | 3.6 | B/D fictional; C Unix workaround not the right mechanism |
| 11 | Cost cut for 2 workflows | **A** (batch the overnight report only) | G6 | batch unsuitable for blocking pre-merge |
| 12 | 14-file review inconsistent | **A** (per-file + cross-file passes) | G7/4.6 | B shifts burden; C context size ≠ attention; D consensus suppresses real bugs |

**Pattern across all 12:** the correct answer is almost always the **deterministic / root-cause / proportionate / least-privilege / structured** option. The distractors are: over-engineering (custom classifier, new model, more infra), prompt-where-you-need-guarantees, blaming working components, or relying on LLM self-confidence/sentiment.

---

## 9. Master mnemonic sheet (the night-before recall layer)

- **27-18-20-20-15** → domain weights (Domain 1 is king).
- **G1 "Determinism beats persuasion"** → guarantee needed = hook/gate, not prompt.
- **TEE** → Tool_use loops, End_turn exits, results = Evidence.
- **Air traffic control** → coordinator owns all routing; subagents are isolated.
- **BYO context** → subagents inherit nothing; parallel = many `Task` in one response; need `"Task"` in `allowedTools`.
- **Post = polish results; intercept = police actions** → `PostToolUse` normalizes; interception blocks.
- **Resume / Fork / Fresh** → stale results → fresh+summary.
- **Grep = inside, Glob = names; Edit needs a unique anchor.**
- **Tools do, Resources show; Project=`.mcp.json`, User=`~/.claude.json`.**
- **auto = maybe; any = some tool; tool = that tool.**
- **FAA** → SKILL.md frontmatter: Fork, Allowed-tools, Argument-hint.
- **Scattered by type → glob rule; folder-confined → directory CLAUDE.md.**
- **P-J-S** → CI: `-p`, `--output-format json`, `--json-schema`.
- **Schema kills syntax, not sense; nullable stops fabrication.**
- **Batch = 50% / 24h / no-SLA / no-mid-request-tools / custom_id.**
- **Cite, Date, Don't-pick** → preserve claim→source, stamp dates, annotate conflicts.
- **Lost-in-the-middle** → key findings first + last; trim tool outputs; case-facts block outside summaries.
- **Self-review is weak → independent instance.**
- **Sentiment ≠ complexity; self-confidence is uncalibrated.**

---

## 10. Out-of-scope — don't overthink these (and don't get baited)

NOT tested (per the guide): fine-tuning/training, API auth/billing/keys/OAuth, language-specific framework internals, **deploying/hosting MCP servers** (infra/networking/containers), Claude's internal architecture/training, Constitutional AI/RLHF, embeddings/vector DBs, **computer use**, **vision/image analysis**, **streaming/SSE implementation**, rate limits/quotas/pricing math, **prompt caching internals** (just know it exists), token-counting algorithms.

If an answer hinges on one of these, it's likely a distractor. The exam is about **architecture and judgment**, not infrastructure or model internals.

---

## 11. Final exam-day strategy

1. **Read the scenario once, then each question against the Golden Principles.** Most questions resolve to "which principle applies here?"
2. **Identify the root cause** before choosing — distractors blame the wrong layer.
3. **Pick the deterministic option** when the word "must/guarantee/before/compliance" appears.
4. **Prefer the proportionate first step** — reject over-engineered options unless the simple fix can't address the root cause.
5. **Never leave a question blank** (no penalty).
6. **Eliminate the two obviously-infra/over-engineered options first**, then decide between the remaining two on root-cause + determinism.
7. Watch for the recurring traps: LLM self-confidence, sentiment-based escalation, "bigger context window fixes attention," "consensus across runs," "batch the blocking workflow," "few-shot to enforce a hard rule," "blame the downstream agent."

You've got this. Drill the Golden Principles and the mnemonic sheet, then use the Quick-Recall doc the morning of.
