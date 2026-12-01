# Data Forge — Technical Skills Workspace

Self-paced technical training with pathways for Data Analysts, FP&A / Cost Analysts, and PMO / Program Coordinators. All lessons, cases and synthetic fixtures are available in English. The local SQL assistant lab includes Japanese input examples to exercise multilingual behavior.

## Technical skill areas

| Area | Coverage |
| --- | --- |
| Data analytics | Python and pandas ingestion, SQLite, SQL windows and NTILE, freight and GMV, lane and seller benchmarks, management KPI reporting |
| Excel and BI | Tables, lookups, PivotTables, Power Query M, VBA refresh controls, Power BI models and DAX, decision decks |
| FP&A and cost engineering | Budgets, ratios, should-cost BOMs, target costing, variance analysis, VE/VA, supplier comparisons, Excel/Python parity, cash flow and feasibility |
| PMO, lean and research | Project initiation, WBS, RACI, Gantt, critical path, risk registers, earned value, Pareto, causal investigation, A3/PDCA, interviews and technology roadmaps |
| Software, AI and operations | Git, pytest, Actions, agent-assisted review, local text-to-SQL, SQLGlot, holdout evaluation, REST, Telegram mocks, systemd |
| Electrical and embedded | Training load schedules, single-line drawings and cable screening, ESP32 serial parsing and monitor tests, mechanical interface review |

The Interview Arena adds 35 CV skills with 210 knowledge questions, 105 interview prompts, 70 live technical tests and 8 mock interview loops. The skill map contains 29 modules, including three role capstones. The CV coverage page maps 43 technical competency groups to their lessons and exam evidence. It links to public hiring guidance, role requirements, assessment blueprints, official training, and candidate accounts.

## Two independent exams per topic

- **Knowledge** uses six scenario questions in each of the 58 topics. Five correct answers pass. Choice positions rotate between attempts.
- **Technical skills** uses an original work sample. For the 29 coding chapters, submit executable work after all automated checks pass. SQL and selected Python and R tasks replay changed inputs. The production SQL lab also checks that the query uses both index keys for a date-range search.
- For the 29 CV-aligned modules, build an artifact in the named tool and import the five-row output CSV. At least four outputs including the critical check must match, and a changed-scenario check must pass. Record reproducible evidence for peer or self-review of four artifact criteria. The browser checks the outputs and records artifact metadata and review notes.
- Both passes are required for current topic completion. Earlier combined exams and workbench notes are included in backups.

The worked lesson, guided drill, work sample and independent exams have different roles. Before checking a solution, predict an output and a boundary. When a method is missed, use the linked lesson and the retrieval queue. Correct due reviews extend the interval from one to three, seven, fourteen and thirty days.

## Coding curriculum

The coding path includes five Python Starter chapters and 24 core chapters in Python, SQL, statistics, R and machine learning. Each coding chapter has three lessons, at least three browser labs and both exams. Four coding portfolio projects have synthetic datasets and review rubrics. The Practice Library brings together 88 labs, 87 guided drills and 29 workbenches.

## Run and verify

Use Node.js 24. Install dependencies with `npm ci`, then run `npm start` and open [the local workspace](http://127.0.0.1:5173). On Windows, `start-local.cmd` also starts the installed app. Pyodide and WebR load on demand, and the SQL exercises use SQLite.

Run `npm run check` to check curriculum structure, lesson alignment, grading, backup compatibility, and TypeScript. The development server's `/__qa` page runs the browser code workers with reference solutions, starters and deliberately weak submissions. `npm run build` generates the site in `build/` and `npm run preview` serves it at the local port 4173. The GitHub Actions workflow checks and publishes the generated files to GitHub Pages. The website source is in `dist/` and `src/`.

## Interview Arena

`#arena` trains every technical skill on the four CVs (35 skills across data and analytics, Excel and BI, cost and finance, delivery and improvement, and software, AI and engineering) for technical interviews. Each skill has:

- **Knowledge test**: six scenario questions with shuffled options, explanations and an 80% pass mark
- **Explain aloud**: three interview questions with a two-minute timer, a model answer checklist and likely follow-ups; 75% self-score to pass
- **Live technical test**: two timed tasks. SQL and Python run in the browser and are checked again on a changed hidden dataset. Excel, Power Query, Power BI and VBA tests provide CSV files to build in the real tool and check the results. Case tests combine numeric checks with a rubric.

Eight mock interview loops (24 parts) cover realistic issues for each role: a regional freight spike, an on-time drop after a carrier change, a margin miss with FX, a supplier quote above should-cost, a launch slipping three weeks, rising scrap, missed alerts after an API change and an LLM feature launch review.

The capability map and four milestones (Foundation, Hands-on, Interview-ready, Loop-ready) show readiness per role. Arena progress is part of the JSON backup.

## Workspace tools

The **Overview** shows a Forge log: a six-month heatmap of study actions (lessons finished, labs passed, exams taken, reviews and focus sessions), the current streak and an adjustable daily target. The log is calculated from saved progress, so it travels with JSON backups.

The **Reference library** (`#library`) holds nine quick-reference sheets (Python, pandas, SQL, Excel and Power Query, DAX, R, statistics, FP&A and cost engineering, Git and pytest), a 60-term glossary and three live calculators for earned value, investment cases and break-even. Every code sample in lessons and sheets has a copy button.

Press **?** for keyboard shortcuts. **G** then a letter jumps between pages: **O** overview, **S** skill map, **C** curriculum, **P** practice, **L** reference library, **R** retrieval review, **M** my progress. **T** starts or pauses the focus timer.

Use **Ctrl+K** or **⌘K** to search for a topic, term, or workspace page. Save a topic to create a reading list. The overview resumes your last study location and tracks topics where both exams have passed. In the CodeMirror editor, **Ctrl+Enter** or **⌘Enter** checks your answer and **Escape** moves focus to the Run button.

Saved work belongs to this browser and site address. To move from another deployment or browser, export a JSON backup through **Progress & backups** there and import it on the new site. Imports recognize original Data Forge v1 exports and preserve exam history, archived drafts, and portfolio work.
