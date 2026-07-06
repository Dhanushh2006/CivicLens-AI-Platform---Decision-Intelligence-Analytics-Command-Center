# CivicLens AI: Prompt Engineering & AI Orchestration Documentation
> **Technical Reference for Google Developer Challenge Judges**

This document details the prompt engineering workflows, designs, and optimization techniques implemented to power the intelligence layer of CivicLens AI. All features leverage `gemini-2.5-flash` due to its high speed, multimodal strength, and JSON schema capabilities.

---

## 🗺️ Prompt Workflow Architecture

CivicLens AI uses two distinct AI pipelines to assist citizens and city administrators:

1.  **Multimodal Vision Pipeline:** Converts citizen photos into structured municipal incident logs.
2.  **Reasoning & Simulation Pipeline:** Simulates cascading impacts of budget/policy choices and structures maintenance work orders.

```mermaid
flowchart TD
    subgraph Vision Pipeline
    A[Citizen Photo Upload] --> B[Convert to Base64]
    B --> C[Gemini 2.5 Flash]
    D[Structured JSON Prompt] --> C
    C --> E[JSON Output Validation]
    E --> F[Autofill Report Form]
    end

    subgraph Reasoning Pipeline
    G[Planner Simulation Prompt] --> H[Direct REST Client]
    I[System Simulation Prompt] --> H
    H --> J[Markdown Rich Response]
    H --> K[Visual Map Indicators]
    end
```

---

## 🔬 Pipeline 1: Multimodal Vision Autocomplete Prompt

### The Prompt
```
You are a staff civic engineer. Look at this photo of a municipal issue. 
Extract the following data into a valid JSON object schema:
{
  "title": "Short title describing the issue",
  "category": "One of: Infrastructure, Safety, Health, Environment, Utility, Accessibility",
  "severity": "One of: Low, Medium, High, Critical",
  "description": "Short 1-2 sentence description explaining the issue seen in the photo",
  "trafficDelay": "Estimated delay (e.g. None, Minor, Major)",
  "safetyRisk": "Short summary of risk",
  "estimatedCost": "Estimated repair cost (e.g. $150, $400)",
  "recommendedAction": "Immediate recommendation steps"
}
Respond with only the raw JSON. Do not write markdown tags.
```

### Prompt Engineering Techniques Used
*   **Role Prompting:** Pre-conditioning the model's perspective as a *"staff civic engineer"*. This adjusts the output tone, focusing the descriptions on engineering, road/building integrity, and specific municipal guidelines rather than casual descriptions.
*   **Structured Output (JSON Schema):** Providing a target JSON structure enforces predictability in output. The client-side code can immediately parse the output using `JSON.parse` and populate fields.
*   **Constraint Injection:** Directing the model to select *categories* and *severities* from explicit lists prevents hallucinations or spelling variations that could break database filters.

### Iteration & Optimization History
*   *Iteration 1:* Prompt requested a general text summary.
    *   *Issue:* The frontend had to use messy regex to try and isolate fields like cost and priority, which was fragile.
*   *Iteration 2:* Requested JSON schema but allowed standard conversational wrapping ("Here is your JSON...").
    *   *Issue:* Parsing threw errors due to the markdown wrappers ` ```json ... ``` `.
*   *Iteration 3 (Final):* Enforced "Respond with only raw JSON" and included validation logic on the client to slice away markdown block delimiters if returned.

---

## 🧪 Pipeline 2: Urban Scenario Simulation

### The Prompt
```
You are the CivicLens Decision Intelligence AI engine.
Analyze the query: "${query}" using your general intelligence and municipal scenario forecasting systems.
We have active files in memory:
- 5 Active Reports (Infrastructure, Utility, Safety, Environment, Accessibility issues).
- Zone details (Zone A: Downtown/Commercial, Zone B: Residential, Zone C: Suburbs, Zone D: Industrial).

Respond in clear, professional markdown explaining:
1. Quantitative Impact (expected scores/percentages)
2. Critical risks or vulnerabilities
3. Recommended actions / scheduling modifications.
Keep it readable, engaging, and professional. Use formatting tags correctly.
```

### Prompt Engineering Techniques Used
*   **Context Grounding:** Feeding details of active files (e.g., specific categories, counts, and zones) ensures the AI responds inside the bounds of the simulated city instead of making generic national forecasts.
*   **Chain-of-Thought (CoT) Prompting:** Requesting structured subdivisions (Quantitative Impact, Critical Risks, Mitigation Actions) forces the model to evaluate the policy changes sequentially, improving risk identification.
*   **Formatting Enforcements:** Specifying markdown allows the client application to render beautiful, rich analytical reports with bold text, tables, and lists.

---

## 🛠️ Pipeline 3: Autopilot Work Order Generation

### The Prompt
```
Generate a professional PDF draft layout for a Municipal Work Order. 
Issue: ${report.title}
Priority: ${report.severity}
Category: ${report.category}
Cost Estimate: ${report.impactAnalysis?.estimatedCost || '$350'}
RecommendedAction: ${report.impactAnalysis?.recommendedAction || 'None'}
Provide the response in clear, structured format. Include Fields like: Work Order Number, Authorized Agent, Contractor allocation notes.
```

### Prompt Engineering Techniques Used
*   **Context Interpolation:** Injects the values of the active incident report directly into the query, forcing highly localized, issue-specific operational specifications.
*   **Formality Alignment:** Demands a "professional PDF layout" format, adjusting Gemini's generation style from conversational agent to structured administrative form document.
