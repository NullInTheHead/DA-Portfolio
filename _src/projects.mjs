// The order within each domain is the display order. Keep metrics next to their
// population and method. A live URL must point to a tested public destination.
export const identity = {
  name: "Niharika Choudhary",
  github: "https://github.com/NullInTheHead",
  linkedin: "https://linkedin.com/in/niha-rika",
  email: "niharikac983@gmail.com",
  resume: "assets/resumes/Niharika-Choudhary-AI-ML-Resume.pdf",
  analyticsResume: "assets/resumes/Niharika-Choudhary-Data-Analyst-Resume.pdf",
  site: "https://nullinthehead.github.io/DA-Portfolio/",
};
export const domains = {
  ml: {
    title: "AI & Machine Learning",
    short: "Machine learning",
    note: "Anomaly detection, document intelligence and predictive models.",
  },
  data: {
    title: "Data Analytics & BI",
    short: "Data analytics",
    note: "Pricing experiments, housing data and retail dashboards.",
  },
  software: {
    title: "Full-stack Development",
    short: "Software",
    note: "Interfaces, APIs, databases and collaborative applications.",
  },
  systems: {
    title: "Systems & Computer Architecture",
    short: "Systems",
    note: "CPU inference, digital logic and computer networks.",
  },
};
export const toolkit = [
  ["Programming", "Python · C++17 · JavaScript · SQL"],
  ["Machine learning", "PyTorch · scikit-learn · ONNX Runtime"],
  ["Data & analytics", "pandas · NumPy · Tableau · Data Studio"],
  ["Frontend & backend", "React · FastAPI · Node.js · Express · Prisma"],
  ["Systems & hardware", "Verilog · Icarus Verilog · Yosys · Arm NEON"],
  ["Tools & infrastructure", "Git · GitHub Actions · Docker · Nginx"],
];
export const projects = [
  {
    id: "visionguard",
    name: "VisionGuard",
    repo: "visionguard",
    featured: true,
    domain: "ml",
    field: "Computer vision",
    type: "Research",
    status: "Active research",
    tools: ["Python", "PyTorch", "ONNX", "PatchCore", "CLIP"],
    summary:
      "A visual inspection system that finds defects and tests what happens when the camera or product changes.",
    question: "How can an excellent detector miss nearly half the defects?",
    problem:
      "A factory needs a decision for each part. A model can rank most flawed parts above normal ones and still miss a defect when a fixed threshold is applied. I wanted to measure both behaviours on products that played no part in choosing the settings.",
    role: "I worked on the PatchCore inspection pipeline, threshold experiments and the demo that connects each score to a heatmap. My research focus is how well a decision rule transfers to an unfamiliar product.",
    pipeline: ["Normal images", "Patch features", "Memory bank", "Anomaly map"],
    build:
      "A frozen WideResNet-50 encodes local patches. The scorer compares them with representative normal patches and projects the distances back onto the image. The local inspection bench accepts uploads. The public version uses precomputed images, maps and test scores.",
    choice:
      "Ten MVTec AD product categories informed the protocol. I held back five to measure transfer. The baseline reserves normal images for calibration, retains 10% of the remaining patches and uses a fixed multiplier of 1.13 on the maximum calibration score.",
    result:
      "Across five held-out products, mean image AUROC was 0.986. Screws scored 0.975, yet only 54.6% of defective screws crossed the operating threshold. The separate zero-shot experiment compared the same 565 images. CLIP text reached 0.795 mean AUROC versus 0.633 for a shared CLIP image bank.",
    limit:
      "AUROC measures ranking. It cannot establish the false-reject cost at a new factory. Text prompts do not produce pixel maps, and simulated blur cannot reproduce every real camera change.",
    next: "Recovery research is ongoing. I am checking fresh runs against saved scores and studying what happens when the bank gains normal examples from the changed camera. A deployment would need independent threshold calibration.",
    stats: [
      ["0.986", "Mean image AUROC"],
      ["5", "Held-out products"],
      ["54.6%", "Screw defect recall"],
    ],
    demo: ["Try the inspector", "https://huggingface.co/spaces/NullInTheHead/visionguard"],
    image: "visionguard",
    alt: "Cable inspection with original image, defect heatmap and threshold histogram.",
    caption:
      "Cable inspection in the public demo. Original imagery from MVTec AD © MVTec Software GmbH, CC BY-NC-SA 4.0. The overlay shows the model’s patch scores.",
    extra: [
      "recovery",
      "Camera-change explorer showing reference-bank experiments. Independent reproduction is in progress.",
    ],
    links: [
      ["Study PDF", "docs/technical-report.pdf"],
      ["Evaluation protocol", "docs/protocol.md"],
      ["Baseline results", "results/e1/metrics.csv"],
      ["CLIP comparison", "results/clip_text/metrics.csv"],
      ["Recovery study", "results/comparison/acquisition.md"],
      ["Replication notes", "docs/replication.md"],
      ["Image licence", "https://creativecommons.org/licenses/by-nc-sa/4.0/"],
    ],
  },
  {
    id: "microinfer",
    name: "MicroInfer",
    repo: "microinfer",
    featured: true,
    domain: "systems",
    field: "ML systems",
    type: "Engine",
    status: "Benchmarked",
    tools: ["C++17", "Arm NEON", "Python", "CMake", "PyTorch"],
    summary:
      "A C++ inference engine for GPT-2 and Qwen that measures the cost of smaller weights on a CPU.",
    question: "When do smaller weights make decoding slower?",
    problem:
      "Lower precision shrinks the model, but the CPU still has to unpack each block. I wanted to separate memory savings, numerical agreement and throughput before choosing a default format.",
    role: "I built and tested a CPU decoder, explored where quantization damages prediction quality and compared the results with PyTorch and llama.cpp. The engine includes a native tokenizer and streams tokens over standard input.",
    pipeline: ["Byte-level BPE", "Attention + KV", "Projection", "Next token"],
    build:
      "GPT-2 uses causal attention, tied embeddings, a key-value cache, blocked projections and a persistent worker pool. Qwen adds grouped-query attention, rotary positions, RMS normalization and SwiGLU. The Arm diagnostic controls the order of floating-point operations separately from the timed build.",
    choice:
      "I measured seven GPT-2 configurations on the same 280 complete WikiText-2 windows. A second experiment used identical Q4_0 weights and two threads on an Apple M3, with a 128-token prompt and 128-token continuation. That comparison isolates implementation differences.",
    result:
      "C++ FP32 perplexity was 29.95. INT8 reached 30.24, and centering the tied embedding brought fitted INT4 down from 326.32 to 33.76 at 69.73 MiB. In the separate matched replay, MicroInfer decoded 74.9 tokens/s versus 264.1 for llama.cpp. Peak memory was 148.4 versus 192.5 MiB.",
    limit:
      "The eight Qwen probes matched 85 greedy IDs in both standard precisions. Default FP32 hidden error reached 0.00243. The optional Arm verification build had zero observed hidden error on the same prompts. Short probes cannot establish general model quality.",
    next: "Profile the unpacking cost of each kernel on another CPU. The tiny Cortex-M4F experiment already matches 32 desktop predictions in emulation. It still needs physical hardware testing.",
    stats: [
      ["286,440", "Targets per format"],
      ["69.73 MiB", "Centered INT4 file"],
      ["74.9 t/s", "Matched Q4_0 decode"],
    ],
    demo: ["Captioned walkthrough", "demo.mp4"],
    image: "microinfer",
    alt: "Apple M3 CPU benchmark charts for cache, precision, threads and input panel size.",
    caption:
      "Measured GPT-2 CPU latency on an Apple M3. Points show the median and whiskers show the interquartile range.",
    links: [
      ["Technical report", "docs/technical-report.pdf"],
      ["Quality study", "docs/corpus.md"],
      ["Matched replay", "docs/matched.md"],
      ["Arm verification", "docs/qwen.md"],
      ["Scaling charts", "results/scaling.svg"],
      ["Embedded tests", "embedded/README.md"],
    ],
  },
  {
    id: "ledgerlens",
    name: "LedgerLens",
    repo: "ledgerlens",
    featured: true,
    domain: "ml",
    field: "Document intelligence",
    type: "Application",
    status: "Working demo",
    tools: ["Python", "FastAPI", "SQLite", "OCR", "Docker"],
    summary:
      "A local invoice review desk that connects extracted fields to the original document and checks bank matches.",
    question: "Which invoices have enough evidence to pass review?",
    problem:
      "A plausible invoice total can still belong to the wrong supplier or transaction. The reviewer needs to see why a candidate matched and where the system lacks evidence.",
    role: "I worked on the extraction, validation and bank-matching pipeline, review interface and experiments comparing rules with model-assisted extraction. I built the evidence view so a reviewer can inspect the exact source of a value.",
    pipeline: ["PDF or scan", "Field evidence", "Bank matching", "Review desk"],
    build:
      "The reader takes positioned PDF text where available and falls back to OCR for scans. Arithmetic checks, duplicate detection and debit matching feed a review policy. The local desk stores decisions in an append-only SQLite audit trail. Eight processing stages can be exported as a redacted trace.",
    choice:
      "The software proposes an outcome and leaves uncertain cases in the queue. It never makes payments. A separate browser demo uses synthetic examples and keeps edits in the tab. Docker Compose runs the persistent local app.",
    result:
      "The frozen synthetic test set contained 100 invoices from unseen suppliers and layouts. The local classifier proposed 38 for acceptance and routed 62 to review. No unsafe proposals were observed among the 38. A separate 20-PDF test found exact-label rules and MicroInfer both read the invoice number and date correctly in every case.",
    limit:
      "With only 38 proposals, an error rate around 7.9% remains plausible by the rule of three. A separate public-layout experiment showed a sharp transfer gap. There is no established production accuracy, adoption or time saving.",
    next: "Measure corrections and review time with consenting reviewers. Test independent documents before considering any change to the approval policy.",
    stats: [
      ["100", "Synthetic invoices"],
      ["38", "Proposed for acceptance"],
      ["62", "Sent to review"],
    ],
    demo: ["Open the review desk", "https://huggingface.co/spaces/NullInTheHead/ledgerlens"],
    image: "ledgerlens",
    alt: "Synthetic invoice with source document, extracted fields and debit review controls.",
    caption: "Public review desk. Selecting a field locates the evidence on a synthetic invoice.",
    extra: [
      "trace",
      "The local trace viewer separates active processing time from elapsed time across eight stages.",
    ],
    links: [
      ["Technical report", "docs/technical-report.pdf"],
      ["Walkthrough", "docs/demo.mp4"],
      ["Frozen results", "reports/test/20261223T141426Z/report.md"],
      ["Native comparison", "reports/microinfer/report.md"],
      ["Tracing", "docs/tracing.md"],
      ["Layout transfer", "reports/public/report.md"],
    ],
  },
  {
    id: "blinkit",
    name: "Blinkit Pricing Intelligence",
    repo: "retail-price-optimization",
    domain: "data",
    field: "Pricing analytics",
    type: "Dashboard",
    status: "Published study",
    tools: ["Python", "pandas", "scikit-learn", "Data Studio"],
    summary:
      "A pricing dashboard and simulation that compare discount depth across 11 grocery categories.",
    question: "Which price changes deserve an experiment?",
    problem:
      "A lower selling price can increase volume, but the observed orders do not show what customers would have bought at a different price. The analysis separates recorded sales from a hypothetical price change.",
    role: "I joined the order, item and product tables, built pricing segments, ran price scenarios and prepared the dashboard exports.",
    pipeline: ["3 CSV tables", "Order-level join", "Price scenarios", "Dashboard"],
    build:
      "Joining on order and product IDs produced 5,000 rows covering 268 product IDs. The notebook derives revenue from unit price and quantity, compares it with listed MRP and uses K-means to group pricing tiers.",
    choice:
      "The simulation tests 70% to 90% of category MRP. It uses the price–quantity correlation as a demand proxy and assumes a small negative response when the correlation is nonnegative.",
    result:
      "The discount rule flagged 26 product-name and category pairs above 30%. Of the three largest categories by recorded revenue, Fruits & Vegetables had the largest simulated upside at 17.6%. That estimate is a reason to test a price, not a realized gain.",
    limit:
      "The CSVs do not establish whether the records came from live operations or a generated exercise. Correlation cannot tell us how a customer will respond to a change in price.",
    next: "Run a controlled price experiment and compare margin, volume and repeat orders before changing the pricing policy.",
    stats: [
      ["5,000", "Order records"],
      ["268", "Product IDs"],
      ["17.6%", "Simulated upside"],
    ],
    demo: [
      "Open Data Studio",
      "https://datastudio.google.com/reporting/eabe1f57-77b4-4d94-814b-8f9bd428c81b",
    ],
    image: "blinkit",
    alt: "Yellow pricing dashboard with sales by category, monthly trends and a product opportunity table.",
    caption:
      "The Data Studio report uses the order exports. Revenue scenarios are calculated in a separate notebook.",
    links: [
      ["Pricing notebook", "notebooks/blinkit_dynamic_pricing.ipynb"],
      ["Category table", "exports/df_category_summary.csv"],
    ],
  },
  {
    id: "housing",
    name: "US House Price Analysis",
    repo: "B_G8_HOUSEPRICELIST",
    domain: "data",
    field: "Housing analytics",
    type: "Analysis",
    status: "Published study",
    team: true,
    tools: ["Python", "pandas", "Tableau"],
    summary:
      "A ten-state listing analysis showing how geography changes the apparent price of a typical home.",
    question: "How representative is the average asking price?",
    problem:
      "Expensive markets can dominate a pooled average. Comparing prices requires looking at the mix of listings as well as the differences between states.",
    role: "I contributed the exploratory analysis notebook, corrected its data path and documented the group project. The cleaning pipeline, statistical work and Tableau dashboards were team deliverables.",
    pipeline: ["Listings", "Clean numeric fields", "State comparisons", "Tableau"],
    build:
      "The team cleaned price strings and bedroom counts and extracted floor area from text. I explored the resulting 11,410 listings, comparing states and checking the distribution of asking prices.",
    choice:
      "I used both medians and means. Recomputing the mean without one large market makes the effect of the sample composition visible.",
    result:
      "The ten-state median was $480,000. The mean was $703,458 across all listings and $559,406 after excluding California. California supplied 2,746 of the 11,410 records.",
    limit:
      "These are asking prices in ten states. The sample cannot establish a national average, sale proceeds or rental yield.",
    next: "Compare states within floor-area and bedroom bands, then validate against transaction prices before using the results for an investment decision.",
    stats: [
      ["11,410", "Clean listings"],
      ["10", "States"],
      ["$480k", "Median asking price"],
    ],
    chart: {
      title: "Mean listing price by sample",
      suffix: "",
      rows: [
        ["California", "$1,157,962", 1157962],
        ["All ten states", "$703,458", 703458],
        ["Excluding CA", "$559,406", 559406],
      ],
    },
    links: [
      ["Exploratory notebook", "notebooks/03_eda.ipynb"],
      ["Tableau workbooks", "tree:tableau"],
      ["Team report", "reports/project_report.pdf"],
      ["Team repository", "https://github.com/vaidehisahu1/B_G8_HOUSEPRICELIST"],
    ],
  },
  {
    id: "retail",
    name: "Retail Store Sales",
    repo: "DVA-capstone-1",
    team: true,
    domain: "data",
    field: "Business intelligence",
    type: "Dashboard",
    status: "Published study",
    tools: ["Google Sheets", "Pivot tables"],
    summary:
      "A retail dashboard that keeps questionable transactions visible alongside category sales.",
    question: "How much of a sales report needs a second look?",
    problem:
      "A tidy chart can hide incomplete transaction records. Our group needed a repeatable way to compare spending and keep data issues available for review.",
    role: "I helped set up the team repository and organize the project deliverables. The cleaning, pivot tables, dashboard and recommendations are credited to the group.",
    pipeline: ["Kaggle exercise", "Data quality flags", "Pivot tables", "Sales report"],
    build:
      "The team standardized a retail practice dataset in Google Sheets. The cleaned table retains a data issue flag and adds weekday, month and year for grouped comparisons.",
    choice:
      "Keeping flagged rows in the table preserves a visible denominator. A reviewer can check the size of the issue before interpreting a category total.",
    result:
      "Of 12,575 transactions, 604 were marked ISSUE and 11,971 were marked OK. The published pivot lists Butchers first with 13.41% of reported spending.",
    limit:
      "The source is a deliberately imperfect practice dataset. The small category differences could change after resolving missing or inconsistent entries.",
    next: "Recalculate each category share with and without flagged transactions and show both estimates beside the dashboard.",
    stats: [
      ["12,575", "Transactions"],
      ["604", "Flagged rows"],
      ["13.41%", "Top category share"],
    ],
    chart: {
      title: "Share of reported spending",
      rows: [
        ["Butchers", "13.41%", 13.41],
        ["Electrical goods", "13.13%", 13.13],
        ["Beverages", "12.70%", 12.7],
        ["Furniture", "12.58%", 12.58],
      ],
    },
    demo: ["View dashboard PDF", "Dashboard/Dashboard.pdf"],
    links: [
      ["Pivot tables", "Calculations and Pivot Tables/Pivot Tables.csv"],
      ["Team report", "Documentation/SectionB_Group10_RetailStoreSalesAnalysis_Report.pdf"],
    ],
  },
  {
    id: "wifi",
    name: "Indoor Wi-Fi Positioning",
    repo: "Hashicy/indoor-wifi-positioning",
    team: true,
    domain: "ml",
    field: "Multitask learning",
    type: "Research",
    status: "Benchmarked",
    tools: ["Python", "PyTorch", "scikit-learn"],
    summary:
      "A shared neural network predicts building, floor and coordinates from the Wi-Fi signals around a phone.",
    question: "How close can a Wi-Fi scan get to a location?",
    problem:
      "Indoor positioning needs to resolve the right building and floor as well as a point on a map. Signal strengths vary across locations, devices and time.",
    role: "I implemented the multitask model, training script and pipeline tests. My work also covered data inspection, location-grouped splitting and a notebook explaining the network. The hybrid ensemble is a team result.",
    pipeline: ["Signal strengths", "Shared trunk", "3 prediction heads", "Position error"],
    build:
      "A shared PyTorch trunk narrows through 512, 256 and 128 hidden units. Building and floor use classification heads. The third head predicts two coordinates. The training pipeline groups observations by location when splitting data.",
    choice:
      "A shared representation reduces duplicated work but can make objectives compete. We evaluated the model separately from the hybrid that combines tree predictions with residual correction.",
    result:
      "On 1,111 scans from the official UJIIndoorLoc evaluation split, the deep baseline averaged 8.95 m of positioning error. The team hybrid averaged 8.51 m, with a median of 6.30 m and a 90th percentile of 17.58 m.",
    limit:
      "A good average can hide large errors in individual rooms. The evaluation covers one campus dataset and cannot establish accuracy in a new building.",
    next: "Compare errors by device, floor and signal coverage. Track how often the model is confidently wrong about the floor.",
    stats: [
      ["1,111", "Evaluation scans"],
      ["8.95 m", "Deep baseline mean"],
      ["8.51 m", "Team hybrid mean"],
    ],
    image: "wifi",
    alt: "Training and validation curves from the shared Wi-Fi positioning model.",
    caption:
      "Learning curves from the multitask training run. Final position errors use a separate evaluation split.",
    links: [
      ["My model", "src/models/multitask_net.py"],
      ["Training script", "src/train_multitask.py"],
      ["Pipeline tests", "tests/test_dl_pipeline.py"],
      ["Team comparison", "results/metrics/hybrid_comparison.csv"],
    ],
  },
  {
    id: "churn",
    name: "Churn Watch",
    repo: "customer-churn-early-warning-system",
    domain: "ml",
    field: "Behaviour modelling",
    type: "Application",
    status: "Live demo",
    tools: ["Python", "Django", "SQLite", "pandas", "scikit-learn"],
    summary:
      "A review queue that shows which visitors might go quiet for 30 days and what moved each score.",
    question: "Does the prediction hold up when the clock moves forward?",
    problem:
      "A retention team can only use what was known at the time of a decision. My first notebook counted events across the whole timeline before selecting visitors. A future visit could change who qualified for the experiment.",
    role: "I rebuilt the evaluation around two dates, wrote a portable scorer and developed a Django review queue. Analysts can inspect the model inputs, save decisions and export a filtered list.",
    pipeline: ["Retailrocket events", "60 days of history", "Risk score", "Analyst review"],
    build:
      "The pipeline derives eight signals from browsing, cart and purchase events. It scores each visitor with logistic regression. The dashboard shows how each signal changes the score. SQLite records decisions with a revision number so an older tab cannot overwrite a newer review.",
    choice:
      "I trained on 28,853 visitors and tested on 6,942 different visitors at a later cutoff. Only the preceding 60 days determine eligibility. The following 30 days determine inactivity. All 6,942 exported scores matched scikit-learn within 1e−12.",
    result:
      "Random forest reached 0.780 ROC AUC. Logistic regression reached 0.775 and the recency baseline reached 0.735. In 2,000 paired resamples, the 95% interval for the forest’s ROC AUC lead over logistic regression ran from −0.0060 to +0.0156. I kept the model that explains each score with eight terms.",
    limit:
      "The public queue uses 240 synthetic visitors. The historical test covers one time period, with 91% of visitors inactive. The model ranks risk. Whether an intervention would change behaviour remains an open question.",
    next: "Evaluate more time windows and test the value of outreach against a no-contact group. At a 10% review budget, the recency baseline actually had slightly better precision than logistic regression.",
    stats: [
      ["6,942", "Later test visitors"],
      ["30 days", "Inactivity window"],
      ["0.775", "Served model ROC AUC"],
    ],
    demoNote: "The free server sleeps when idle. If the queue doesn’t open, wait a minute and reload.",
    demo: ["Open review queue", "https://churn-watch-niharika.onrender.com/"],
    image: "churn.png",
    alt: "Churn Watch dashboard with synthetic visitors grouped by review status and risk score.",
    caption: "The guest queue uses synthetic examples. No messages are sent and reviews reset when the service restarts.",
    chart: {
      title: "Later cohort ROC AUC",
      max: 1,
      rows: [
        ["Random forest", "0.780", 0.7797],
        ["Logistic", "0.775", 0.7749],
        ["Recency", "0.735", 0.7352],
      ],
    },
    links: [
      ["Forward evaluation", "reports/README.md"],
      ["Training pipeline", "scoring/train.py"],
      ["Review workflow", "cases/views.py"],
      ["Original notebook", "notebook/churn_project_colab.ipynb"],
    ],
  },
  {
    id: "momentum",
    name: "Momentum",
    repo: "Momentum",
    domain: "software",
    field: "Full-stack development",
    type: "Application",
    status: "Live demo",
    tools: ["React", "Node.js", "Express", "Prisma", "PostgreSQL"],
    summary: "A habit tracker that counts each check-in once and gives partners separate histories.",
    question: "What if both tabs check off the same habit?",
    problem:
      "Two quick requests should never earn two rewards. A partner also needs to see progress without gaining control over someone else’s entries.",
    role: "I built the React dashboard and Express API, aligned the Prisma migrations with the data model and added tests for shared goals and concurrent check-ins.",
    pipeline: ["Local calendar day", "Permission check", "PostgreSQL transaction", "Progress view"],
    build:
      "The server resolves the user’s calendar day and checks the schedule. It records the completion, reconciles the daily bonus and updates the score in a single transaction. Partners have separate log entries.",
    choice:
      "A unique constraint on habit, participant and day catches duplicates at the database. Taking locks in a consistent order also protects totals when requests arrive together.",
    result:
      "Integration tests on PostgreSQL cover duplicate check-ins, partner consent, account boundaries and bonus updates. The public tour lets visitors check off a habit and explore its history without signing up.",
    limit:
      "The sample tour stays in one browser tab. Accounts save habits in PostgreSQL. The free API can take a while to wake up, and a server restart ends active sessions.",
    next: "Measure how long the dashboard takes to load for accounts with a full year of check-ins and compare repeat visits with cold starts.",
    stats: [
      ["React", "Interface"],
      ["Express", "HTTP API"],
      ["PostgreSQL", "Storage"],
    ],
    demoNote: "Choose “Explore the demo” for sample habits or create an account to save your own. The first sign-in can take a minute.",
    demo: ["Try the habit tracker", "https://momentum-pearl.vercel.app/"],
    image: "momentum.png",
    alt: "Momentum habit dashboard with a sample daily schedule and check-in controls.",
    caption: "Interactive tour with sample habits. Changes stay in this tab.",
    links: [
      ["Prisma schema", "backend/prisma/schema.prisma"],
      ["Daily check-ins", "backend/src/api/logs/services.js"],
      ["Integration tests", "backend/test/integration/account.test.js"],
      ["Dashboard", "frontend/src/pages/Dashboard.jsx"],
    ],
  },
  {
    id: "auragram",
    name: "AuraGram",
    repo: "ianshpwr/Auragram",
    branch: "master",
    team: true,
    domain: "software",
    field: "Backend engineering",
    type: "Application",
    status: "Source available",
    tools: ["JavaScript", "Node.js", "MongoDB"],
    summary: "Database recovery and event submission for a team-built social application.",
    question: "What happens when an event arrives before the database is ready?",
    problem:
      "A social feed needs to distinguish a rejected event from one that has been accepted for background processing. A transient database failure adds a second source of uncertainty.",
    role: "I worked on MongoDB connection handling, retry and shutdown behaviour, the event submission controller and team documentation. The wider social application was built collaboratively.",
    pipeline: ["Client event", "Controller", "Event + job", "Worker"],
    build:
      "The server checks incoming events, applies an abuse check and hands accepted events to the creation and queueing service. A separate database module owns the connection lifecycle.",
    choice:
      "Centralizing connection recovery avoids independent retry loops inside each request. Deferring work to a job requires the client to distinguish submission from completion.",
    result:
      "The database and controller changes are visible in the commit history. The separation between the submission route and worker is inspectable in the application source.",
    limit:
      "Source review cannot establish delivery guarantees, recovery time or production throughput.",
    next: "Introduce a controlled database interruption during a test run and check that a repeated submission cannot create a duplicate event.",
    stats: [
      ["Node.js", "Server"],
      ["MongoDB", "Database"],
      ["Queued", "Event processing"],
    ],
    links: [
      ["Event controller", "backend/src/controllers/eventsController.js"],
      ["Connection handling", "backend/src/config/db.js"],
      ["My changes", "https://github.com/ianshpwr/Auragram/commit/ace2978"],
    ],
  },
  {
    id: "fleet",
    name: "Fleet Maintenance Dashboard",
    repo: "Ankit35027/Test",
    team: true,
    domain: "software",
    field: "Applied AI interface",
    type: "Dashboard",
    status: "Prototype",
    tools: ["Python", "Streamlit", "pandas"],
    summary:
      "A review interface for vehicle readings, model outputs and generated maintenance reports.",
    question: "How should a dashboard separate sensor readings from advice?",
    problem:
      "Vehicle measurements, a model prediction and a generated recommendation carry different levels of uncertainty. A reviewer needs to see which part produced each result.",
    role: "I redesigned the Streamlit interface and worked on dependency setup. The wider prediction and report-generation pipeline belongs to the team.",
    pipeline: ["Vehicle inputs", "Prediction", "Session state", "Report view"],
    build:
      "The dashboard presents vehicle type, usage hours and engine temperature alongside additional readings. Separate tabs show the prediction, generated report and project context.",
    choice:
      "Streamlit session state keeps a result available across rerenders. This is useful for exploration but requires care when inputs change between analyses.",
    result:
      "The committed interface separates the prediction and report stages and includes progress and configuration feedback. The related maintenance app is linked as part of the same project.",
    limit:
      "The work is a prototype. There is no verified fleet deployment, safety validation or measured reduction in downtime.",
    next: "Add a visible snapshot of the exact inputs used for each report and test the interface with unavailable model services.",
    stats: [
      ["Streamlit", "Interface"],
      ["3 tabs", "Dashboard structure"],
      ["Team", "Model pipeline"],
    ],
    links: [
      ["Dashboard source", "app.py"],
      ["Workflow", "PROJECT_WORKFLOW_REPORT.md"],
      ["Related app", "https://github.com/Ankit35027/Maintenance_App"],
    ],
  },
  {
    id: "investmate",
    name: "InvestMate",
    repo: "InvestMate",
    domain: "software",
    field: "Full-stack development",
    type: "Application",
    status: "Live demo",
    tools: ["React", "Firebase", "Firestore", "Node.js", "CoinGecko"],
    summary: "A paper trading dashboard that rebuilds every balance from the trade history.",
    question: "What changes when you sell half a position?",
    problem:
      "A sale changes several numbers at once. The dashboard has to remove the right fraction of the purchase cost, record the gain or loss and keep enough history to explain both.",
    role: "I built the transaction ledger, React dashboard, price service and Firestore rules. I added a browser demo so the full calculation can be inspected without an account.",
    pipeline: ["Trade record", "Position ledger", "Price snapshot", "Portfolio view"],
    build:
      "The ledger replays trades in order for each asset. A sale removes a proportional share of the remaining cost. Price alerts and allocation use the same positions. A small Node.js endpoint validates and caches CoinGecko responses.",
    choice:
      "Quantities use eight decimal places and prices use four. Integer arithmetic keeps fractional trades reproducible. The account version writes a trade and its balance in one Firestore transaction so two tabs cannot spend the same units.",
    result:
      "The sample trades produce a cost of $11,955 and a value of $13,506.75 at the supplied prices. The $1,551.75 difference is still unrealised. Sales have already realised another $93. Tests cover partial sales, invalid quantities, concurrent writes and access between accounts.",
    limit:
      "The public demo stores simulated trades in this browser. It uses labelled sample prices until refreshed. Account permissions were tested with Firebase emulators. Production cloud sync is disabled pending a rules review.",
    next: "Validate the Firestore rules against the intended project before enabling account sync. Test longer trade histories and document the rounding policy for other currencies.",
    stats: [
      ["8", "Supported assets"],
      ["250", "Trades per asset"],
      ["4", "Price decimal places"],
    ],
    demoNote: "Try a simulated trade without signing in. The demo saves entries in this browser.",
    demo: ["Try paper trades", "https://invest-mate-five.vercel.app/"],
    image: "investmate.png",
    alt: "InvestMate sample portfolio with a holdings table, allocation chart and realised and unrealised gains.",
    caption: "A sample portfolio built from trades. All prices and balances shown here are illustrative.",
    links: [
      ["Trade calculations", "src/domain/ledger.mjs"],
      ["Account transactions", "src/domain/repository.mjs"],
      ["Firestore rules", "firestore.rules"],
      ["Market data endpoint", "api/quotes.js"],
    ],
  },
  {
    id: "cache",
    name: "RISC Takers Cache Controller",
    repo: "risc-takers-cache-controller",
    team: true,
    domain: "systems",
    field: "Computer architecture",
    type: "Hardware",
    status: "Simulated",
    tools: ["Verilog", "Icarus Verilog", "Yosys", "Python"],
    summary:
      "A 1 KiB direct-mapped cache with self-checking storage tests and a waveform explorer.",
    question: "What makes an address a hit in one clock cycle?",
    problem:
      "A cache must quickly find the one line an address can occupy, confirm that the stored tag matches and return the requested word. An unrelated block can compete for the same line.",
    role: "I designed the address decoder, tag RAM, valid-bit array and data RAM. I added storage testbenches, interface specifications, synthesis checks and the block diagram. My teammates worked on the controller and integration.",
    pipeline: ["32-bit address", "Line index", "Tag + valid", "32-bit word"],
    build:
      "The decoder splits the address into a 22-bit tag, 6-bit index, 2-bit word selector and 2-bit byte offset. Each of 64 lines holds four 32-bit words. The team controller refills a full 16-byte block on a read miss.",
    choice:
      "Write-through updates backing memory on a write hit. A write miss bypasses allocation. This avoids dirty-line eviction logic at the cost of more traffic to memory.",
    result:
      "The saved loop trace records 305 hits in 324 accesses. The sequential trace had 150 hits in 200 accesses. The conflict trace had no hits in 200 accesses. The timing model assigns one cycle to a hit and 16 extra cycles to a miss.",
    limit:
      "These are simulated trace results. They cannot establish frequency or throughput on physical silicon.",
    next: "Repeat the access traces with a two-way design and compare the reduction in conflict misses against additional tag comparison logic.",
    stats: [
      ["1 KiB", "Data capacity"],
      ["64", "Cache lines"],
      ["16 B", "Per line"],
    ],
    demo: ["Waveform explorer", "https://nullinthehead.github.io/risc-takers-cache-controller/"],
    image: "cache",
    alt: "Waveform explorer tracking the address, tags, hit signal and clock cycles on a simulated read.",
    caption: "The team’s waveform explorer separates read hits, refills and write policies.",
    extra: ["cache-layout", "My block diagram of the controller interfaces and storage path."],
    links: [
      ["Address decoder", "rtl/address_decoder.v"],
      ["Storage test", "tb/tb_storage_lookup.v"],
      ["Timing summary", "results/amat_summary.txt"],
      ["Team report", "docs/report.pdf"],
    ],
  },
  {
    id: "teamx",
    name: "TeamX Network Lab",
    repo: "Hashicy/TeamX",
    team: true,
    domain: "systems",
    field: "Computer networks",
    type: "Lab",
    status: "Lab tested",
    tools: ["Python", "Nginx", "DNS", "HTTP"],
    summary:
      "A multi-machine network lab exploring DNS, reverse proxying, conditional requests and failover.",
    question: "Why can the same request return both 304 and 200?",
    problem:
      "A browser can reuse a response only if the server agrees that the representation is unchanged. In a load-balanced setup, the next request might reach a different machine.",
    role: "I implemented conditional requests and HEAD support on Backend B, worked on backup DNS and isolation configuration, and recorded evidence from the fourth machine. The four-machine network was a team effort.",
    pipeline: ["Client + DNS", "Nginx edge", "Backend A or B", "ETag check"],
    build:
      "The lab routes requests through Nginx to two Python servers. Each backend identifies its response with an ETag. A matching If-None-Match request can reuse the cached body.",
    choice:
      "The backend identity is part of the status response. That makes routing visible and gives different bodies different validators, even when both machines are healthy.",
    result:
      "A fresh check of Backend B returned 200 for a first GET, 304 with no body for a matching tag and 200 after changing the tag. HEAD returned headers with no body. An unknown route returned 404.",
    limit:
      "The five fresh checks used the actual Python request handler on loopback. Network failover and DNS behaviour are documented separately in the team lab evidence.",
    next: "Automate the two-backend sequence and measure how often revalidation reuses a response when the edge switches servers.",
    stats: [
      ["2", "Backend servers"],
      ["304", "Matching validator"],
      ["0 B", "304 response body"],
    ],
    demo: ["Explore the lab", "https://hashicy.github.io/TeamX/"],
    links: [
      ["Backend B", "backends/backend-b/server.py"],
      ["Lab evidence", "configuration/phase2/README.md"],
      ["Team report", "docs/TeamX_Phase2_Final_Report.pdf"],
    ],
  },
];
