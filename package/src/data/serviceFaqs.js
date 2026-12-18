// Frequently asked questions shown at the bottom of each service page, and sent to
// search engines as FAQ structured data. Keyed by the service's Contentful slug.
// Keep answers in line with the page text. The AI Safety Guard core is open source;
// the other products are in development.

const serviceFaqs = {
  "ai-safety-guard-for-industrial-machines": [
    {
      q: "What is an AI safety guard for industrial machines?",
      a: "It is a checkpoint between AI tools and plant equipment. Every request an AI assistant or agent sends to a PLC goes through the guard first. On a real machine the AI can read values and diagnostics, and every change is blocked. On simulators and test benches you list, changes are checked against your rules and limits.",
    },
    {
      q: "Does it replace our existing safety systems?",
      a: "No. Safety PLCs, interlocks and emergency stops stay exactly as they are. The guard adds a layer in front of AI-generated commands, which most industrial networks were never designed to question.",
    },
    {
      q: "What happens when the guard blocks a command?",
      a: "The change never reaches the PLC. The AI gets the reason back, and the block is recorded with the rule that applied, so engineers can see what the AI tried to do and why it was stopped.",
    },
    {
      q: "Can it stop an AI agent that is stuck in a loop?",
      a: "On real machines the AI can't change anything, so a loop can't touch the process. On test setups, \"revoke AI access\" cuts the AI off at once. It is not an emergency stop and doesn't stop any machine.",
    },
    {
      q: "Why does it record every AI command?",
      a: "A full record of what the AI asked for, what was allowed and what was blocked lets engineers investigate incidents, and gives auditors and insurers the evidence they need when AI is used on the factory floor.",
    },
    {
      q: "Is the AI Safety Guard available now?",
      a: "Yes. The open-source core is on GitHub. The plant-wide version is in early access.",
    },
  ],

  "ai-coding-tools-control-center": [
    {
      q: "Which AI coding tools does the Control Center cover?",
      a: "It is built for teams that use several AI coding tools at once, such as Claude Code, Cursor, Codex and GitHub Copilot, and brings their spend and usage into one dashboard.",
    },
    {
      q: "How does it stop AI coding tools from overspending?",
      a: "You set budgets by team, project or person. The Control Center tracks spend live, sends alerts as limits get close, and can enforce hard limits when they are reached.",
    },
    {
      q: "What is a runaway coding agent?",
      a: "An AI coding agent that gets stuck in a loop, retrying the same task over and over, can burn through a month's budget overnight. The loop breaker spots this pattern and stops the agent before costs pile up.",
    },
    {
      q: "How do we know if AI coding tools are paying off?",
      a: "The return-on-investment view ties what each tool costs to the work it helped deliver, so engineering and finance leaders can see which tools are worth their price.",
    },
    {
      q: "Who is the Control Center for?",
      a: "Engineering leaders, platform teams and finance teams who manage AI developer tools across several vendors, teams and accounts.",
    },
    {
      q: "Is the Control Center available now?",
      a: "It is in development. Teams can join early access as design partners and run a short pilot. Pricing is planned per developer seat, with founding-customer pricing for early partners.",
    },
  ],

  "ai-data-guard-and-answer-checker": [
    {
      q: "What does the AI Data Guard do?",
      a: "It sits between an AI assistant or agent and your databases. Every query the AI makes is checked against the access rights of the person asking, and data that person isn't allowed to see is blocked or masked before it is returned.",
    },
    {
      q: "What does the Answer Checker do?",
      a: "It compares the AI's answer with your company's agreed business definitions, such as revenue, active customer or churn, and warns the user when the answer doesn't match.",
    },
    {
      q: "Does it catch AI hallucinations in data answers?",
      a: "It catches one of the most common and costly kinds: a confident answer built on the wrong definition or the wrong data. When the answer doesn't line up with your definitions, the user sees a warning next to it.",
    },
    {
      q: "Do we need to set up new permissions for the AI?",
      a: "The Data Guard applies the access rights each user already has, so the AI can never show someone more than they could see themselves.",
    },
    {
      q: "Is every AI query recorded?",
      a: "Yes. Every query, every block and every warning is recorded, which gives security and compliance teams a clear trail of what the AI accessed and said.",
    },
    {
      q: "Is the Data Guard available now?",
      a: "It is in development. Data teams can join early access as design partners and run a short pilot. Pricing is planned per connected database, with founding-customer pricing for early partners.",
    },
  ],

  "practice-databases-for-ai-training": [
    {
      q: "What are practice databases for AI training?",
      a: "They are full, realistic company databases built for training, testing and benchmarking AI data agents. Each one comes with a set of tasks and questions whose answers can be checked automatically.",
    },
    {
      q: "Why not train data agents on clean sample data?",
      a: "Real company databases are large and messy, with inconsistent names, duplicates, missing values and long histories. Agents that only practice on clean data tend to fail when they meet the real thing.",
    },
    {
      q: "How are the answers checked automatically?",
      a: "Every task comes with a known correct answer, so an agent's result can be scored without a person reviewing it. That makes it easy to measure progress and compare agents over time.",
    },
    {
      q: "Can we choose the type of business and the size of the database?",
      a: "Yes. You choose the kind of business and the size of database you need, and we deliver the database with its tasks and checkable answers.",
    },
    {
      q: "Does any real company's data go into these databases?",
      a: "No. The databases are built from scratch to look and behave like real company data, so they can be shared and used for training without privacy concerns.",
    },
    {
      q: "How do we get practice databases?",
      a: "They are in development. AI labs and teams building data agents can contact us to discuss their needs. Pricing is planned per database package.",
    },
  ],
};

export default serviceFaqs;
