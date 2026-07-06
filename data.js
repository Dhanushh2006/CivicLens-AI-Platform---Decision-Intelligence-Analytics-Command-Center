// Preseeded mock datasets for CivicLens AI
export const initialReports = [
  {
    id: "rep-101",
    title: "Major Pothole on Broad Street",
    category: "Infrastructure",
    description: "Large pothole in the middle lane causing cars to swerve dangerously. Needs urgent patching.",
    latitude: 40.7128,
    longitude: -74.0060,
    status: "Pending",
    severity: "High",
    timestamp: "2026-07-06T14:30:00Z",
    upvotes: 24,
    reporter: "Sarah Jenkins",
    comments: [
      { author: "City Agent", text: "Report received. Queueing for inspection.", time: "2026-07-06T15:00:00Z" }
    ],
    impactAnalysis: {
      trafficDelay: "10-15 mins",
      safetyRisk: "High (potential tire blowouts)",
      estimatedCost: "$350",
      recommendedAction: "Dispatch road repair crew within 24 hours."
    }
  },
  {
    id: "rep-102",
    title: "Broken Streetlight near Maple Park",
    category: "Safety",
    description: "The street light at the corner of 5th Ave and Maple St is completely dark. Hard for pedestrians to see at night.",
    latitude: 40.7158,
    longitude: -74.0080,
    status: "Scheduled",
    severity: "Medium",
    timestamp: "2026-07-05T21:15:00Z",
    upvotes: 12,
    reporter: "David Chen",
    comments: [
      { author: "Admin", text: "Maintenance team scheduled for Tuesday morning.", time: "2026-07-06T09:00:00Z" }
    ],
    impactAnalysis: {
      trafficDelay: "None",
      safetyRisk: "Medium (low visibility area)",
      estimatedCost: "$120",
      recommendedAction: "Replace light fixture during regular Tuesday dispatch."
    }
  },
  {
    id: "rep-103",
    title: "Water Main Leak on Elm Drive",
    category: "Utility",
    description: "Significant water bubbling up from the sidewalk seam. Thousands of gallons being wasted.",
    latitude: 40.7110,
    longitude: -74.0030,
    status: "Pending",
    severity: "Critical",
    timestamp: "2026-07-06T18:45:00Z",
    upvotes: 45,
    reporter: "Elena Rostova",
    comments: [],
    impactAnalysis: {
      trafficDelay: "Moderate (sidewalk closed)",
      safetyRisk: "Medium (slipping hazard)",
      estimatedCost: "$1,200",
      recommendedAction: "Emergency shutdown of section valves and immediate pipe replacement."
    }
  },
  {
    id: "rep-104",
    title: "Trash Accumulation in Community Garden",
    category: "Environment",
    description: "Illegal dumping of plastic bags and old furniture in the northeast corner of the garden.",
    latitude: 40.7180,
    longitude: -74.0010,
    status: "Resolved",
    severity: "Low",
    timestamp: "2026-07-04T10:00:00Z",
    upvotes: 18,
    reporter: "Marcus Brody",
    comments: [
      { author: "GreenTeam", text: "Cleaned up by volunteers and city sanitation.", time: "2026-07-05T16:00:00Z" }
    ],
    impactAnalysis: {
      trafficDelay: "None",
      safetyRisk: "Low (environmental hazard)",
      estimatedCost: "$150",
      recommendedAction: "Sanitation truck pick-up and community clean-up crew dispatch."
    }
  },
  {
    id: "rep-105",
    title: "Blocked Wheelchair Ramp on 3rd St",
    category: "Accessibility",
    description: "A commercial delivery box has been left blocking the ADA ramp access for over two days.",
    latitude: 40.7140,
    longitude: -74.0045,
    status: "Pending",
    severity: "High",
    timestamp: "2026-07-06T08:30:00Z",
    upvotes: 31,
    reporter: "Jordan Taylor",
    comments: [],
    impactAnalysis: {
      trafficDelay: "None",
      safetyRisk: "High (disabled citizens forced onto active roadway)",
      estimatedCost: "$50 (citation fee)",
      recommendedAction: "Dispatch parking enforcement to fine owner and remove blockage."
    }
  }
];

export const preseededSimulations = [
  {
    prompt: "reallocate budget",
    response: `### AI Simulation: Budget Reallocation Analysis
**Proposed Change:** Reallocate 12% of the Waste Management budget to Road Infrastructure Maintenance.

#### 📊 Quantitative Impact Assessment
*   **Infrastructure Quality:** +15% expected improvement in road safety score over 3 months. Average pothole repair time drops from 4.8 days to **1.5 days**.
*   **Sanitation & Waste:** +8% risk of garbage backlog in commercial zones. Expected trash clearance times could slow down by **24-36 hours**.
*   **Socio-Economic Index:** Low-income neighborhoods will benefit from safer roads but are 2.5x more vulnerable to sanitation build-up.

#### ⚠️ Critical Vulnerabilities & Risks
1.  **Garbage Accumulation Hotspots:** Zone C and Zone D currently run on thin operational margins. A 12% cut will trigger public complaints regarding skipped trash cycles.
2.  **Environmental Hazard:** Delayed organic waste pick-ups will increase pest issues by estimated **18%** during summer.

#### 💡 Recommended Mitigation Actions
*   *Phase the Shift:* Reallocate in increments of 4% over a 3-month trial.
*   *Smart Scheduling:* Optimize trash collection routes using GPS tracking to offset the reduced budget by 5% efficiency gains.
*   *Community Volunteering:* Fund local community cleanup collectives using small micro-grants ($5,000 total) to cover the waste collection gaps.`
  },
  {
    prompt: "flash flood",
    response: `### AI Simulation: Extreme Weather Event Scenario (Flash Flood)
**Event Profile:** 3 inches of rainfall in 2 hours affecting Zone A and Downtown.

#### 🌊 Hydro-Dynamic Predictions
*   **Flooding Hotspots:** The intersection of Broad St & Elm Dr has an **85% probability** of water accumulation exceeding 12 inches due to drainage silt blockage.
*   **Power Grid Integrity:** Substation A-12 has a **15% risk** of short-circuit, potentially affecting power supply for 4,500 residential units.

#### 🚦 Traffic & Mobility Disturbance
*   Transit line 4 will experience **30+ minute delays**.
*   Broad Street will become impassable for non-emergency vehicles within 45 minutes of storm onset.

#### 🚨 Emergency Response Dispatch Protocol
1.  **Pre-deploy Drainage Teams:** Immediately dispatch maintenance crews to clear silt traps at Elm Drive *before* the rainfall onset.
2.  **Reroute Bus Transit:** Automatically divert Line 4 buses via Grand Avenue.
3.  **Deploy Sandbags:** Coordinate with local volunteers to place sandbags near Substation A-12.`
  },
  {
    prompt: "smart utility",
    response: `### AI Simulation: Smart Utility Transition (Grid Automation)
**Proposed Change:** Install smart water meters and pressure control valves across Zone C.

#### 💧 Resource Conservation Projections
*   **Water Waste Reduction:** An estimated **1.2 million gallons** of water saved monthly by detecting micro-leaks in real-time.
*   **Infrastructure Lifespan:** Pressure stabilization will reduce pipe bursts by **22%** in Zone C over 5 years.
*   **Financial ROI:** The initial capital expenditure ($420k) will break even in **3.2 years** due to reduced billing overhead and leak repairs.

#### ⚙️ Deployment Challenges
*   **Intermittent Disruptions:** Localized water shutdowns (2 hours max) required in 8 sectors during installation.
*   **Data Security:** Ensures strict encryption standards for utility meters to protect household usage patterns.`
  }
];
