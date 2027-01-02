# Phase 14.2A editorial comparison

The Phase 14.2 direction is retained. This is a targeted polish of titles, repeated qualifications, ownership language, customer journey labels and quality-assurance scope. No visual redesign.

## Chapter headings

| Chapter | Before | After | Navigation |
| --- | --- | --- | --- |
| 01 | A shared frontend for everyday banking | A unified digital banking experience | Introduction |
| 02 | Complex requirements. One coherent experience. | Complex requirements. One coherent experience. | Context and challenge |
| 03 | Prioritise the moments that carry consequence | Designing for moments that matter | Design priorities |
| 04 | Structure the product around customer intent | Product strategy & customer intent | Product strategy |
| 05 | Turn requirements into interaction behaviour | From requirements to experience | Approach |
| 06 | One shared shell. Clear routes through it. | One architecture. Connected services. | Architecture |
| 07 | Where my frontend responsibility began and ended | My Role & Contribution | My contribution |
| 08 | Make each decision earn its complexity | The decisions behind the experience | Design decisions |
| 09 | Follow the customer through the product | Banking through the customer’s eyes | Customer journeys |
| 10 | Consistent patterns, documented as a system | A scalable design language | Design language |
| 11 | An interface architecture built around state | Design to Code | Design to Code |
| 12 | Separate coverage from customer evidence | Validation & Quality Assurance | Quality assurance |
| 13 | What exists, what was checked, what remains unmeasured | Product outcomes & impact | Outcomes & impact |
| 14 | Resolve the gaps that affect confidence | Reflection & continuous improvement | Reflection |
| 15 | Connect product judgement with reliable implementation | Designed for clarity. Engineered for continuity. | Conclusion |

## Changed narrative and evidence text

The comparison below records each changed paragraph or structured evidence block. Unchanged text and all preserved visual compositions remain in the full narrative.

### 01 — A unified digital banking experience

**Before**

The Customer Portal connects account applications, everyday banking and financial records through one responsive customer-facing frontend. The challenge was to make very different tasks feel coherent without flattening the requirements that make them different.

An applicant needs to understand what the bank requires and what comes next. A signed-in customer needs a financial position, a clear route to an action and a record of the result. The portal brings those intentions into a shared interface, while allowing personal and business journeys to ask different questions.

My role was Frontend Engineer. My remit covered account applications, payments and transfers, the dashboard, shared navigation and responsive behaviour. I brought UX/UI and product-design judgement to how those requirements became routes, states, forms and feedback, working within the wider team’s product direction and banking requirements.

This case study focuses on the customer-facing frontend, which runs on simulated banking data. It distinguishes implemented behaviour, recorded prototype checks, intended customer outcomes and the work still needed to establish those outcomes.

**After**

The eNL Mutual Bank Customer Portal brings account opening, everyday banking and financial management into one coherent digital experience.

Designed to accommodate personal and business banking requirements, the platform connects complex financial journeys through a consistent, responsive interface architecture.

My role was Frontend Engineer. My contribution focused on frontend engineering, interaction design and translating banking requirements into intuitive, connected customer experiences across desktop, tablet and mobile.

The frontend runs on simulated banking data. The case study follows the product capabilities, the thinking behind them and the evidence available to assess their impact.


### 02 — Complex requirements. One coherent experience.

**Before**

Account opening carries a much greater information load than a transfer. The comparison below counts answers, choices, documents and steps in the represented journeys. It describes interface effort, rather than measured completion time or customer behaviour.

**After**

Account opening carries a much greater information load than a transfer. The comparison below counts the answers, choices, documents and steps required by each journey, making that difference tangible.

**Before**

I grouped the product requirements into seven connected challenges. This is my retrospective analysis of the implemented portal, used to explain the priorities and trade-offs that follow.

**After**

Looking back at the implemented portal, seven connected challenges explain its priorities. The product analysis and trade-offs in this case study are my assessment of the experience, informed by the interface and its requirements.

**Before**

```json
{
  "k": "ann",
  "id": "home-full",
  "marks": [
    [
      1,
      8.7,
      9,
      87.6,
      9.5,
      "Position",
      "Four figures summarise balance, money in, savings and expenses, each with its change since last month."
    ],
    [
      2,
      8.7,
      23.2,
      58,
      13.8,
      "Accounts",
      "Each account keeps its own card, name, masked number and balance."
    ],
    [
      3,
      8.7,
      38,
      58,
      29.8,
      "Activity",
      "The five latest movements, with direction shown by sign and colour."
    ],
    [
      4,
      67.8,
      20.2,
      28.6,
      32,
      "Action",
      "Six frequent tasks, one press from the first screen."
    ],
    [
      5,
      67.8,
      53.6,
      28.6,
      37.6,
      "Progress and people",
      "Goals and frequent recipients, useful without being urgent."
    ]
  ],
  "caption": "The intended reading order moves from financial position to accounts, activity and the next action. This is an interface hierarchy, not a finding from customer research."
}
```

**After**

```json
{
  "k": "ann",
  "id": "home-full",
  "marks": [
    [
      1,
      8.7,
      9,
      87.6,
      9.5,
      "Position",
      "Four figures summarise balance, money in, savings and expenses, each with its change since last month."
    ],
    [
      2,
      8.7,
      23.2,
      58,
      13.8,
      "Accounts",
      "Each account keeps its own card, name, masked number and balance."
    ],
    [
      3,
      8.7,
      38,
      58,
      29.8,
      "Activity",
      "The five latest movements, with direction shown by sign and colour."
    ],
    [
      4,
      67.8,
      20.2,
      28.6,
      32,
      "Action",
      "Six frequent tasks, one press from the first screen."
    ],
    [
      5,
      67.8,
      53.6,
      28.6,
      37.6,
      "Progress and people",
      "Goals and frequent recipients, useful without being urgent."
    ]
  ],
  "caption": "The reading order moves from financial position to accounts, activity and the next action."
}
```

**Before**

Consistency also has an engineering cost. Repeated account selection, code entry and result patterns need a common vocabulary and, where appropriate, shared implementation. The evaluation identifies where behavioural consistency and component reuse still need work.

**After**

Consistency also has an engineering cost. Repeated account selection, code entry and result patterns need a common vocabulary and shared implementation where their behaviour is the same.


### 03 — Designing for moments that matter

**Before**

The objectives below are tied to observable interface capabilities. Their presence can be inspected; their effect on confidence, task completion and operational support needs separate evidence from customer use.

**After**

These objectives connect the product priorities to concrete interface capabilities: clear information, deliberate actions and continuity across services and devices.


### 04 — Product strategy & customer intent

**Before**

Product definition starts with tasks and dependencies, rather than a list of screens. The model in this chapter is my retrospective reading of the implemented portal and its requirements.

**After**

Product strategy starts with what customers need to accomplish and the requirements that shape each task. Accounts, recipients and records connect services that might otherwise become isolated screens.

**Before**

Account opening adds conditional dependencies: customer type, identity document and business type change the questions and the path. These rules should inform both the journey and its progress indicator. The current gaps in progress and recovery are addressed in the evaluation.

**After**

Account opening adds conditional dependencies: customer type, identity document and business type change the questions and the path. Those rules shape the sequence, the information requested and the progress a customer needs to understand.


### 05 — From requirements to experience

**Before**

I worked from an existing interface foundation. My frontend work connected screens through routes and shared navigation, implemented form rules and feedback, and adapted the experience across desktop, tablet and phone. It built on established product direction rather than claiming sole ownership of the original design.

**After**

I worked from an existing interface foundation and the wider team’s product direction. My frontend work connected screens through routes and shared navigation, implemented form rules and feedback, and adapted the experience across desktop, tablet and mobile.

**Before**

Banking requirements and shared product decisions set the boundaries. My contribution was in how the requirements within my remit were sequenced, expressed in the interface and supported when a customer needed to correct an answer or change direction.

The working method links requirements, experience architecture, implementation, interaction states and responsive adaptation. Validation then checks the represented journey rather than judging an isolated screen only by its appearance.

**After**

Shared product decisions and banking rules shaped the implementation. Within my remit, I translated those requirements into the sequence of questions, conditional fields, validation and feedback. This kept product intent connected to the behaviour customers encounter.

Requirements, experience architecture and implementation informed one another. A conditional field changes a journey; a confirmation needs the right information in state; a responsive layout must retain the context of the task.


### 06 — One architecture. Connected services.

**Before**

The diagrams document the structure of the implemented frontend. They explain the relationships between routes, services and journey states, rather than presenting a new navigation concept.

**After**

Public entry and signed-in services share a clear route structure. The diagrams show how the working frontend connects services and journey states around those two contexts.

**Before**

Login and recovery sit together on the public side. Signed-in views share a route guard and layout. The engineering chapter distinguishes this frontend navigation boundary from the server-side controls a banking service requires.

**After**

Login and recovery sit together on the public side. A route guard and shared layout organise signed-in views, keeping navigation and common tools consistent across services.

**Before**

Transactions, statements and documents answer different record-keeping questions. Transactions combine search and filters with PDF export; statements are organised by account and year; customer documents sit with the profile. The narrative does not equate a visible action with a verified download capability.

**After**

Transactions, statements and documents answer different record-keeping questions. Transactions combine search and filters with PDF export; statements are organised by account and year; customer documents sit with the profile.


### 07 — My Role & Contribution

**Before**

My responsibility was frontend engineering across applications, payments and transfers, the dashboard, shared navigation and responsive behaviour. I applied design judgement within that scope, rather than treating implementation as a translation of static screens.

The wider team and the bank supplied product direction and many of the rules. My contribution was to make the requirements within my remit work as connected interactions, with the right fields, transitions, feedback and device behaviour.

**After**

My responsibility combined frontend engineering with interaction design judgement: turning banking requirements into connected applications, payment and transfer experiences, dashboard views and responsive navigation.

The wider product team and the bank provided shared direction and banking rules. I built on that foundation through application architecture and interface behaviour: deciding how information, routes, conditional logic and feedback work together within my frontend remit.


### 08 — The decisions behind the experience

**Before**

Six decisions connect the implemented interface with its product rationale. The trade-offs are my retrospective assessment of the experience; they are not presented as records of customer research or stakeholder workshops.

```json
{
  "k": "decision",
  "n": "01",
  "title": "Give the dashboard an order",
  "rows": [
    {
      "t": "Situation",
      "x": "Position, account detail and frequent actions compete for the first screen."
    },
    {
      "t": "Product decision",
      "x": "Prioritise financial position, then accounts and activity, with actions and supporting information beside them."
    },
    {
      "t": "Trade-off",
      "x": "An action-first layout could favour repeat tasks. It would also ask customers to act before reviewing their position; display preferences offer some flexibility."
    },
    {
      "t": "My frontend responsibility",
      "x": "Dashboard layout and responsive frontend behaviour within my remit."
    },
    {
      "t": "Observed evidence",
      "x": "The represented desktop and phone layouts retain the same information priority."
    },
    {
      "t": "Outcome to evaluate",
      "x": "Test time to find a balance or start a task, and how customers use display preferences."
    }
  ],
  "visual": {
    "k": "fig",
    "layout": "split",
    "items": [
      {
        "id": "home-desktop",
        "label": "Desktop: information left, action right"
      },
      {
        "id": "home-mobile",
        "label": "Phone: position still first"
      }
    ],
    "caption": "The narrower column supports the first without interrupting it. On a phone there is only one column, so the order has to do all the work.",
    "wide": "first"
  }
}
```

```json
{
  "k": "decision",
  "n": "02",
  "title": "Keep one flat menu and organise inside the page",
  "rows": [
    {
      "t": "Situation",
      "x": "A broad service set needs a stable place without creating a separate navigation model for each page."
    },
    {
      "t": "Product decision",
      "x": "Keep primary destinations stable and organise related payment and purchase variations inside their pages."
    },
    {
      "t": "Trade-off",
      "x": "A shorter grouped menu would hide destinations behind category names. A flat menu is longer, but makes the available services visible."
    },
    {
      "t": "My frontend responsibility",
      "x": "The shared menu/header and their expanded, collapsed and phone-drawer behaviour."
    },
    {
      "t": "Observed evidence",
      "x": "The same destinations remain available at each width; the approved frame demonstration shows how services share that shell."
    },
    {
      "t": "Outcome to evaluate",
      "x": "Test discoverability, navigation versus search use and the paths taken to complete common tasks."
    }
  ],
  "visual": {
    "k": "fig",
    "layout": "split",
    "items": [
      {
        "id": "payments",
        "label": "Six ways to pay, one page"
      },
      {
        "id": "search-results",
        "label": "Search finds people and transactions"
      }
    ],
    "caption": "Tabs keep related payments together. Search gives customers who know what they want a direct route.",
    "wide": "first"
  }
}
```

```json
{
  "k": "decision",
  "n": "03",
  "title": "Ask for confirmation before a transfer",
  "rows": [
    {
      "t": "Situation",
      "x": "A transfer can contain plausible details and still name the wrong account or amount."
    },
    {
      "t": "Product decision",
      "x": "Use the code step for review as well as confirmation, repeating source, destination, amount and reference before progression."
    },
    {
      "t": "Trade-off",
      "x": "A shorter flow reduces reading but removes an opportunity to spot a mistake. The interaction cost has to be justified by the consequence of the task."
    },
    {
      "t": "My frontend responsibility",
      "x": "Frontend transfer checks, code entry, confirmation and result feedback."
    },
    {
      "t": "Observed evidence",
      "x": "The transfer demonstration repeats the same facts during entry, at confirmation and in the result."
    },
    {
      "t": "Outcome to evaluate",
      "x": "Observe corrections before confirmation, comprehension of the summary and abandonment at this point."
    }
  ],
  "visual": {
    "k": "fig",
    "layout": "sequence",
    "items": [
      {
        "id": "transfer-form",
        "label": "Say what should happen"
      },
      {
        "id": "transfer-check",
        "label": "Check it, then approve"
      },
      {
        "id": "transfer-done",
        "label": "Keep the result"
      }
    ],
    "caption": "The same amount, accounts and reference appear at every stage, so there are two chances to notice a mistake before anything moves."
  }
}
```

```json
{
  "k": "decision",
  "n": "04",
  "title": "Change the form of the menu, and keep its contents",
  "rows": [
    {
      "t": "Situation",
      "x": "A persistent desktop menu consumes too much of a narrow screen."
    },
    {
      "t": "Product decision",
      "x": "Change how navigation opens while preserving its names, order and destinations."
    },
    {
      "t": "Trade-off",
      "x": "A bottom tab bar could keep a few services close at hand, but would require demoting the rest of this broader service set."
    },
    {
      "t": "My frontend responsibility",
      "x": "Responsive layout and menu behaviour across desktop, tablet and phone."
    },
    {
      "t": "Observed evidence",
      "x": "The navigation demonstration preserves the service set while changing the menu into its narrow and drawer forms."
    },
    {
      "t": "Outcome to evaluate",
      "x": "Test whether first-time and returning customers can locate the same service after changing device."
    }
  ],
  "visual": {
    "k": "fig",
    "layout": "trio",
    "items": [
      {
        "id": "payments-tablet",
        "label": "Tablet: a narrow strip"
      },
      {
        "id": "goals-mobile",
        "label": "Phone: out of the way"
      },
      {
        "id": "menu-mobile",
        "label": "Phone: opened on request"
      }
    ],
    "caption": "The content gains the full width of the phone, and the complete menu is one press away."
  }
}
```

```json
{
  "k": "decision",
  "n": "05",
  "title": "Repeat the interaction, and change the content",
  "rows": [
    {
      "t": "Situation",
      "x": "Account selection, amount entry, code entry and results recur across services."
    },
    {
      "t": "Product decision",
      "x": "Use recognisable interaction patterns, while letting task-specific fields and explanations differ."
    },
    {
      "t": "Trade-off",
      "x": "Optimising each page independently could suit one task but increase learning and maintenance across the product. Some code consolidation is still incomplete."
    },
    {
      "t": "My frontend responsibility",
      "x": "These interaction patterns in the payment and transfer journeys within my frontend scope."
    },
    {
      "t": "Observed evidence",
      "x": "Related controls and outcomes recur in the interface; the engineering assessment identifies parallel implementations still needing extraction."
    },
    {
      "t": "Outcome to evaluate",
      "x": "Evaluate consistency of error recovery and the maintenance effect of consolidating the highest-risk repeated patterns."
    }
  ],
  "visual": {
    "k": "fig",
    "layout": "duo",
    "items": [
      {
        "id": "c-selector",
        "label": "Choosing an account"
      },
      {
        "id": "electricity",
        "label": "The same choice, buying electricity"
      }
    ],
    "caption": "The account picker always shows a balance, because the next question is how much."
  }
}
```

```json
{
  "k": "decision",
  "n": "06",
  "title": "Design the state between start and success",
  "rows": [
    {
      "t": "Situation",
      "x": "Incomplete forms, empty results and interrupted applications are normal task states."
    },
    {
      "t": "Product decision",
      "x": "Make missing information and recovery paths visible, rather than designing only the first and successful screens."
    },
    {
      "t": "Trade-off",
      "x": "More feedback can help recovery but can also overload a step; messages need to explain the specific problem and the next action."
    },
    {
      "t": "My frontend responsibility",
      "x": "Validation and feedback in applications, payments and transfers."
    },
    {
      "t": "Observed evidence",
      "x": "The interface includes validation summaries, field feedback and empty states. Save and progress behaviour still have documented improvement areas."
    },
    {
      "t": "Outcome to evaluate",
      "x": "Test whether customers recover without losing work, and whether the messages make the next step clear."
    }
  ],
  "visual": {
    "k": "fig",
    "layout": "duo",
    "items": [
      {
        "id": "apply-errors",
        "label": "What is missing, and where"
      },
      {
        "id": "statements-empty",
        "label": "Nothing found, said plainly"
      }
    ],
    "caption": "A summary tells the customer how much is left, and the message beside the field tells them where to look. An empty result gets its own explanation."
  }
}
```

**After**

Six decisions connect the product’s requirements to its interface behaviour. Together they show how information hierarchy, navigation, review, responsiveness and feedback support a coherent banking experience.

```json
{
  "k": "decision",
  "n": "01",
  "title": "Give the dashboard an order",
  "rows": [
    {
      "t": "Challenge",
      "x": "Position, account detail and frequent actions compete for the first screen."
    },
    {
      "t": "Design response",
      "x": "Prioritise financial position, then accounts and activity, with actions and supporting information beside them."
    },
    {
      "t": "Trade-off",
      "x": "An action-first layout could favour repeat tasks. It would also ask customers to act before reviewing their position; display preferences offer some flexibility."
    },
    {
      "t": "My contribution",
      "x": "Dashboard layout, information hierarchy and responsive frontend behaviour."
    },
    {
      "t": "In use",
      "x": "Desktop and phone layouts retain the same information priority: financial position first, then accounts, activity and actions."
    },
    {
      "t": "Next opportunity",
      "x": "Test time to find a balance or start a task, and how customers use display preferences."
    }
  ],
  "visual": {
    "k": "fig",
    "layout": "split",
    "items": [
      {
        "id": "home-desktop",
        "label": "Desktop: information left, action right"
      },
      {
        "id": "home-mobile",
        "label": "Phone: position still first"
      }
    ],
    "caption": "The narrower column supports the first without interrupting it. On a phone there is only one column, so the order has to do all the work.",
    "wide": "first"
  }
}
```

```json
{
  "k": "decision",
  "n": "02",
  "title": "Keep one flat menu and organise inside the page",
  "rows": [
    {
      "t": "Challenge",
      "x": "A broad service set needs a stable place without creating a separate navigation model for each page."
    },
    {
      "t": "Design response",
      "x": "Keep primary destinations stable and organise related payment and purchase variations inside their pages."
    },
    {
      "t": "Trade-off",
      "x": "A shorter grouped menu would hide destinations behind category names. A flat menu is longer, but makes the available services visible."
    },
    {
      "t": "My contribution",
      "x": "The shared menu/header and their expanded, collapsed and phone-drawer behaviour."
    },
    {
      "t": "In use",
      "x": "The same destinations remain available across widths, while related tasks share the service page and its navigation frame."
    },
    {
      "t": "Next opportunity",
      "x": "Test discoverability, navigation versus search use and the paths taken to complete common tasks."
    }
  ],
  "visual": {
    "k": "fig",
    "layout": "split",
    "items": [
      {
        "id": "payments",
        "label": "Six ways to pay, one page"
      },
      {
        "id": "search-results",
        "label": "Search finds people and transactions"
      }
    ],
    "caption": "Tabs keep related payments together. Search gives customers who know what they want a direct route.",
    "wide": "first"
  }
}
```

```json
{
  "k": "decision",
  "n": "03",
  "title": "Ask for confirmation before a transfer",
  "rows": [
    {
      "t": "Challenge",
      "x": "A transfer can contain plausible details and still name the wrong account or amount."
    },
    {
      "t": "Design response",
      "x": "Use the code step for review as well as confirmation, repeating source, destination, amount and reference before progression."
    },
    {
      "t": "Trade-off",
      "x": "A shorter flow reduces reading but removes an opportunity to spot a mistake. The interaction cost has to be justified by the consequence of the task."
    },
    {
      "t": "My contribution",
      "x": "Frontend transfer checks, code entry, confirmation and result feedback."
    },
    {
      "t": "In use",
      "x": "The transfer demonstration repeats the same facts during entry, at confirmation and in the result."
    },
    {
      "t": "Next opportunity",
      "x": "Observe corrections before confirmation, comprehension of the summary and abandonment at this point."
    }
  ],
  "visual": {
    "k": "fig",
    "layout": "sequence",
    "items": [
      {
        "id": "transfer-form",
        "label": "Say what should happen"
      },
      {
        "id": "transfer-check",
        "label": "Check it, then approve"
      },
      {
        "id": "transfer-done",
        "label": "Keep the result"
      }
    ],
    "caption": "The same amount, accounts and reference appear at every stage, so there are two chances to notice a mistake before anything moves."
  }
}
```

```json
{
  "k": "decision",
  "n": "04",
  "title": "Change the form of the menu, and keep its contents",
  "rows": [
    {
      "t": "Challenge",
      "x": "A persistent desktop menu consumes too much of a narrow screen."
    },
    {
      "t": "Design response",
      "x": "Change how navigation opens while preserving its names, order and destinations."
    },
    {
      "t": "Trade-off",
      "x": "Keeping the complete service set in a drawer gives content more room, at the cost of an extra action to open navigation."
    },
    {
      "t": "My contribution",
      "x": "Responsive layout and menu behaviour across desktop, tablet and phone."
    },
    {
      "t": "In use",
      "x": "The navigation demonstration preserves the service set while changing the menu into its narrow and drawer forms."
    },
    {
      "t": "Next opportunity",
      "x": "Test whether first-time and returning customers can locate the same service after changing device."
    }
  ],
  "visual": {
    "k": "fig",
    "layout": "trio",
    "items": [
      {
        "id": "payments-tablet",
        "label": "Tablet: a narrow strip"
      },
      {
        "id": "goals-mobile",
        "label": "Phone: out of the way"
      },
      {
        "id": "menu-mobile",
        "label": "Phone: opened on request"
      }
    ],
    "caption": "The content gains the full width of the phone, and the complete menu is one press away."
  }
}
```

```json
{
  "k": "decision",
  "n": "05",
  "title": "Repeat the interaction, and change the content",
  "rows": [
    {
      "t": "Challenge",
      "x": "Account selection, amount entry, code entry and results recur across services."
    },
    {
      "t": "Design response",
      "x": "Use recognisable interaction patterns, while letting task-specific fields and explanations differ."
    },
    {
      "t": "Trade-off",
      "x": "Shared patterns reduce variation, but need enough flexibility for service-specific fields and outcomes."
    },
    {
      "t": "My contribution",
      "x": "These interaction patterns in the payment and transfer journeys."
    },
    {
      "t": "In use",
      "x": "Account selection and result patterns recur across services. Consolidating their page-level implementations is the next maintainability priority."
    },
    {
      "t": "Next opportunity",
      "x": "Evaluate consistency of error recovery and the maintenance effect of consolidating the highest-risk repeated patterns."
    }
  ],
  "visual": {
    "k": "fig",
    "layout": "duo",
    "items": [
      {
        "id": "c-selector",
        "label": "Choosing an account"
      },
      {
        "id": "electricity",
        "label": "The same choice, buying electricity"
      }
    ],
    "caption": "The account picker always shows a balance, because the next question is how much."
  }
}
```

```json
{
  "k": "decision",
  "n": "06",
  "title": "Design the state between start and success",
  "rows": [
    {
      "t": "Challenge",
      "x": "Incomplete forms, empty results and interrupted applications are normal task states."
    },
    {
      "t": "Design response",
      "x": "Make missing information and recovery paths visible, rather than designing only the first and successful screens."
    },
    {
      "t": "Trade-off",
      "x": "More feedback can help recovery but can also overload a step; messages need to explain the specific problem and the next action."
    },
    {
      "t": "My contribution",
      "x": "Validation and feedback in applications, payments and transfers."
    },
    {
      "t": "In use",
      "x": "Validation summaries identify what remains, field messages locate the issue, and empty states explain why no information is shown."
    },
    {
      "t": "Next opportunity",
      "x": "Test whether customers recover without losing work, and whether the messages make the next step clear."
    }
  ],
  "visual": {
    "k": "fig",
    "layout": "duo",
    "items": [
      {
        "id": "apply-errors",
        "label": "What is missing, and where"
      },
      {
        "id": "statements-empty",
        "label": "Nothing found, said plainly"
      }
    ],
    "caption": "A summary tells the customer how much is left, and the message beside the field tells them where to look. An empty result gets its own explanation."
  }
}
```


### 09 — Banking through the customer’s eyes

**Before**

The customer experience is best understood as connected tasks: entering the bank, understanding a position, acting on it and keeping the resulting records. Each example below links the intention to an interface decision and an observable frontend behaviour.

**After**

A banking relationship moves from joining the bank to understanding a financial position, making decisions and keeping records. These seven connected journeys show how the interface supports each intention.

**Before**

```json
{
  "k": "story",
  "rows": [
    {
      "t": "Customer intention",
      "x": "Open an account and understand what information is required."
    },
    {
      "t": "Product challenge",
      "x": "Different applicants need different identity, business and ownership information."
    },
    {
      "t": "Experience approach",
      "x": "Sequence related questions and explain requirements near the point of entry."
    },
    {
      "t": "Frontend engineering",
      "x": "Conditional application steps, field checks, upload feedback and ID-derived date of birth."
    },
    {
      "t": "Observed frontend result",
      "x": "Personal and business applicants can follow represented paths through a common application structure. Dependable restoration remains a next-iteration requirement."
    }
  ]
}
```

**After**

```json
{
  "k": "story",
  "rows": [
    {
      "t": "Opening an account",
      "x": "Personal and business applicants begin with the same intention, but need different identity, business and ownership information. Related questions are grouped into steps, with explanations close to the point of entry."
    },
    {
      "t": "Following the right path",
      "x": "Conditional application logic changes what follows. Field checks, upload feedback and a date of birth derived from a South African ID keep related information consistent."
    },
    {
      "t": "Reaching review",
      "x": "A common application structure carries each applicant towards review and consent, while allowing the requirements of the path to differ."
    }
  ]
}
```

**Before**

Business applications carry the most involved requirements. Directors or members, signatories and beneficial owners have separate information and documents. The interface groups these into manageable sections and provides review before consent. Reliable saving and restoration remain a specific improvement area, rather than an outcome assumed from the presence of a Save for Later control.

**After**

Business applications carry the most involved requirements. Directors or members, signatories and beneficial owners have separate information and documents. The interface groups these into manageable sections and provides review before consent, so each requirement has a clear place in the journey.

**Before**

```json
{
  "k": "fig",
  "layout": "trio",
  "items": [
    {
      "id": "apply-tablet",
      "label": "Tablet"
    },
    {
      "id": "apply-mobile-about",
      "label": "Phone"
    },
    {
      "id": "progress-saved",
      "label": "Save for later"
    }
  ],
  "caption": "On a phone, paired fields stack and buttons take the full width. The application offers a Save for Later entry point; recovery behaviour is evaluated separately."
}
```

**After**

```json
{
  "k": "fig",
  "layout": "trio",
  "items": [
    {
      "id": "apply-tablet",
      "label": "Tablet"
    },
    {
      "id": "apply-mobile-about",
      "label": "Phone"
    },
    {
      "id": "progress-saved",
      "label": "Save for later"
    }
  ],
  "caption": "On a phone, paired fields stack and buttons take the full width. Save for Later remains available within the application."
}
```

**Before**

```json
{
  "k": "story",
  "rows": [
    {
      "t": "Customer intention",
      "x": "Understand the available position and find the account behind it."
    },
    {
      "t": "Product challenge",
      "x": "A summary needs to remain useful without hiding account-level detail or actions."
    },
    {
      "t": "Experience approach",
      "x": "Connect the dashboard summary, account lists and contextual actions."
    },
    {
      "t": "Frontend engineering",
      "x": "Repeated cards/rows, responsive information order and persisted dashboard display choices."
    },
    {
      "t": "Observed frontend result",
      "x": "The frontend lets a customer move from a summary to the relevant account and service. Its effect on task speed needs user evidence."
    }
  ]
}
```

**After**

```json
{
  "k": "story",
  "rows": [
    {
      "t": "Understanding the position",
      "x": "The dashboard establishes a financial overview before account-level details and actions. A customer can move from the summary to the account and service they need."
    },
    {
      "t": "Keeping context",
      "x": "Repeated cards and rows connect balances, recent activity and contextual actions. Persisted display choices allow the dashboard presentation to adapt to individual preferences."
    },
    {
      "t": "Across devices",
      "x": "Responsive information order keeps the financial position prominent as the layout changes from desktop to mobile."
    }
  ]
}
```

**Before**

```json
{
  "k": "story",
  "rows": [
    {
      "t": "Customer intention",
      "x": "Review who or what will receive an amount before continuing."
    },
    {
      "t": "Product challenge",
      "x": "Own-account transfers, beneficiaries and billers require different details and clear commitment."
    },
    {
      "t": "Experience approach",
      "x": "Collect recipient-specific information inside a familiar sequence and repeat relevant facts for review."
    },
    {
      "t": "Frontend engineering",
      "x": "Account/amount/reference checks, beneficiary list actions, code-entry behaviour and result states."
    },
    {
      "t": "Observed frontend result",
      "x": "The represented flows provide review and result information. Consistency across all confirmation patterns remains an improvement area."
    }
  ]
}
```

**After**

```json
{
  "k": "story",
  "rows": [
    {
      "t": "Moving money deliberately",
      "x": "Own-account transfers, beneficiaries and billers need different details. Recipient-specific fields sit within a familiar sequence, so the task changes without losing its structure."
    },
    {
      "t": "Reviewing the commitment",
      "x": "Account, amount and reference checks support progression. The transfer repeats those details at confirmation, allowing the customer to review the instruction alongside code entry."
    },
    {
      "t": "Understanding the result",
      "x": "Result states carry the relevant transaction information forward, connecting the action with a record of what the interface has completed."
    }
  ]
}
```

**Before**

```json
{
  "k": "story",
  "rows": [
    {
      "t": "Customer intention",
      "x": "Use a mobile number for the represented PayShap tasks."
    },
    {
      "t": "Product challenge",
      "x": "The feature introduces different tasks and vocabulary alongside established payment methods."
    },
    {
      "t": "Experience approach",
      "x": "Group register, send, request and receive with explanations near the forms."
    },
    {
      "t": "Frontend engineering",
      "x": "Task tabs with their own fields, interface checks and result dialogs."
    },
    {
      "t": "Observed frontend result",
      "x": "The PayShap interface has an understandable place inside Payments; the case study does not establish network integration."
    }
  ]
}
```

**After**

```json
{
  "k": "story",
  "rows": [
    {
      "t": "Paying with a mobile number",
      "x": "PayShap introduces an alternative to account-number-based payments. Register, send, request and receive tasks sit together inside Payments, with explanations beside the forms."
    },
    {
      "t": "Keeping the task clear",
      "x": "Task tabs reveal the appropriate fields and interface checks. Each task has its own result dialog while retaining the structure of the surrounding service."
    }
  ]
}
```

**Before**

```json
{
  "k": "story",
  "rows": [
    {
      "t": "Customer intention",
      "x": "Complete a purchase and find the token, code or receipt needed afterwards."
    },
    {
      "t": "Product challenge",
      "x": "Different purchases need different outputs, even when account and amount patterns recur."
    },
    {
      "t": "Experience approach",
      "x": "Keep the service structure familiar and give the useful output clear prominence in the result."
    },
    {
      "t": "Frontend engineering",
      "x": "Purchase-specific fields and result states; cash-sending code presentation with copy/share affordances."
    },
    {
      "t": "Observed frontend result",
      "x": "The interface distinguishes tokens, voucher codes and transaction details so the intended output is easy to identify."
    }
  ]
}
```

**After**

```json
{
  "k": "story",
  "rows": [
    {
      "t": "Buying what is needed",
      "x": "Electricity, airtime, vouchers and cash services share familiar account and amount patterns, while collecting the information each purchase requires."
    },
    {
      "t": "Making the output useful",
      "x": "The result gives prominence to the token, voucher code or transaction detail needed afterwards. Cash-sending code presentation includes copy and share affordances."
    }
  ]
}
```

**Before**

```json
{
  "k": "story",
  "rows": [
    {
      "t": "Customer intention",
      "x": "Understand a goal, recurring expense or illustrative affordability result."
    },
    {
      "t": "Product challenge",
      "x": "An unexplained score or chart gives little basis for a decision."
    },
    {
      "t": "Experience approach",
      "x": "Keep inputs and explanations visible beside the result."
    },
    {
      "t": "Frontend engineering",
      "x": "Client-side affordability and goal calculations, subscription views and an assistant using prepared responses."
    },
    {
      "t": "Observed frontend result",
      "x": "The frontend demonstrates interpretation as well as display. It does not establish a personalised financial-advice service."
    }
  ]
}
```

**After**

```json
{
  "k": "story",
  "rows": [
    {
      "t": "Making sense of the numbers",
      "x": "Goals, recurring expenses and affordability views connect financial figures to a question the customer can act on. Inputs and explanations remain visible beside the result."
    },
    {
      "t": "Explaining the calculation",
      "x": "Goal and affordability calculations run in the browser; subscription views organise recurring costs. The assistant offers prepared responses, complementing the information tools with a conversational entry point."
    }
  ]
}
```

**Before**

```json
{
  "k": "story",
  "rows": [
    {
      "t": "Customer intention",
      "x": "Find the record relevant to a payment, period or account."
    },
    {
      "t": "Product challenge",
      "x": "A customer may remember a name, an amount or a month rather than the exact transaction."
    },
    {
      "t": "Experience approach",
      "x": "Separate transaction search, account statements and profile documents by purpose."
    },
    {
      "t": "Frontend engineering",
      "x": "Combined transaction filters and PDF export, with account/year statement navigation and document views."
    },
    {
      "t": "Observed frontend result",
      "x": "The represented record tools support finding and retaining transaction information; a visible action alone is not treated as proof of a completed capability."
    }
  ]
}
```

**After**

```json
{
  "k": "story",
  "rows": [
    {
      "t": "Finding the right record",
      "x": "A customer may remember a name, an amount or a month. Transaction search and combined filters support those different ways of finding an entry."
    },
    {
      "t": "Keeping the evidence",
      "x": "Transaction PDF export supports retaining a result. Account-and-year statement navigation and profile documents provide separate routes to other records; statement download remains a completion priority."
    }
  ]
}
```


### 10 — A scalable design language

**Before**

The component library is retrospective design system documentation based on the original product interfaces. It records observed patterns, variants and states as a reference. It is distinct from the production component architecture and is not claimed here as original design-system authorship.

```json
{
  "k": "stats",
  "items": [
    {
      "v": "45",
      "l": "documented components"
    },
    {
      "v": "129",
      "l": "documented variants and states"
    },
    {
      "v": "165",
      "l": "variables"
    },
    {
      "v": "33",
      "l": "styles"
    },
    {
      "v": "31",
      "l": "icons"
    }
  ]
}
```

**After**

The design library is retrospective design system documentation based on the original product interfaces. Its figures describe library coverage, distinct from the production component count.

```json
{
  "k": "stats",
  "items": [
    {
      "v": "45",
      "l": "design library components"
    },
    {
      "v": "129",
      "l": "variants and states"
    },
    {
      "v": "165",
      "l": "variables"
    },
    {
      "v": "33",
      "l": "styles"
    },
    {
      "v": "31",
      "l": "icons"
    }
  ]
}
```

**Before**

eNL purple, #662E91, supports account identity, selection and primary actions; pale lilac, #F0EAF4, supports quieter emphasis. Green, amber and red communicate status and transaction meaning. The theme also contains a darker set of colour roles, whose completeness needs its own review.

**After**

eNL purple, #662E91, anchors identity, selection and primary actions; pale lilac, #F0EAF4, provides quieter emphasis. Green, amber and red communicate status and transaction meaning. A darker set of colour roles provides a foundation for theme development.

**Before**

The observed product interface uses Inter Extra Light, with different base sizes for public and signed-in pages. That creates a restrained visual character, but very light small text needs careful readability and contrast evaluation. The documented style is evidence of the product as built, not a claim of completed accessibility validation.

**After**

The product uses Inter Extra Light, with different base sizes for public and signed-in pages. Type hierarchy separates balances, page titles, labels and supporting text, giving each level a consistent role across the interface.

**Before**

Responsive variants document how the same pattern changes form. The menu, header tools and content layouts are represented at different widths, while the engineering chapter distinguishes those documented patterns from what has already been consolidated in code.

**After**

Responsive patterns preserve the meaning of a component as its form changes. Navigation narrows or becomes a drawer; cards and fields restack; shared controls retain familiar labels and states. Together, foundations and reusable patterns provide a vocabulary for consistent implementation and future extension.


### 11 — Design to Code

**Before**

The portal is a React and TypeScript single-page application. Its frontend architecture follows the product structure: public entry, signed-in services, a shared frame and local task states.

**After**

React and TypeScript connect the product’s design principles to working interface behaviour. A shared application frame provides continuity; service components handle their own data, conditions and task states.

**Before**

Applications apply conditional rules at a larger scale. Customer, document and business types alter the path. Progress and recovery need to follow that same journey model consistently; the evaluation identifies where the implementation still falls short.

**After**

Applications apply conditional rules at a larger scale. Customer, document and business types alter the path, while shared fields and validation messages keep recurring requirements consistent.

**Before**

The represented banking data is local to the frontend. Production authentication, authorization and transaction processing require authoritative services and controls beyond these interface states. A dedicated data layer would also need caching, refresh and service-error handling when live integrations are introduced.

**After**

React Context and local task state manage the frontend experience. Authoritative authentication, authorisation and transaction processing belong to backend services; live integration would also require a data layer for caching, refresh and service-error handling.

**Before**

Those repeated interaction components are a practical consolidation priority. A shared implementation would make a change in one critical pattern easier to apply consistently across services; that benefit is a proposed improvement, not a measured saving.

**After**

Consolidating account selection, code entry and result behaviour into shared components would let a change to a critical interaction carry through to every service that uses it.

**Before**

Role-based colour tokens provide a vocabulary for alignment between the documented library and the code. Repeated values and duplicated patterns identify concrete work for the next iteration instead of implying that the two structures already match one-to-one.

**After**

Role-based colour tokens connect design intent to the frontend. Aligning repeated values and interaction components would strengthen that connection, so visual and behavioural changes can be maintained together.

**Before**

Native form controls, adjustable text and restrained transitions provide useful foundations. Page loading, performance profiling and an accessibility review of contrast, focus and announced feedback remain necessary parts of production readiness.

**After**

Native form controls, adjustable text and restrained transitions support accessibility. The next quality review should test contrast, keyboard focus and announced feedback alongside page loading and performance.


### 12 — Validation & Quality Assurance

**Before**

Validation has to distinguish whether a represented journey can be completed from whether customers understand it. The recorded checks address structure and behaviour; research with real customers is still needed to assess usability and outcomes.

The existing evidence includes a connected prototype representing screens and states across desktop, tablet and phone. Its recorded inventory and checks support inspection of navigation, connection coverage, dialogs and interaction states. They are historical prototype evidence, not a new claim of production service verification.

```json
{
  "k": "stats",
  "items": [
    {
      "v": "471",
      "l": "recorded screens and states connected"
    },
    {
      "v": "4,340",
      "l": "recorded prototype connections"
    },
    {
      "v": "96",
      "l": "recorded journey checks: 32 journeys on three devices"
    },
    {
      "v": "145",
      "l": "recorded dialogs and panels, each with a way out"
    },
    {
      "v": "18",
      "l": "recorded component state connections"
    },
    {
      "v": "6",
      "l": "recorded starting points on each device"
    }
  ]
}
```

**After**

Quality assurance asks whether a journey connects, whether its states make sense and whether customers can recover or leave a dialog. The connected prototype makes these behaviours available for exploration across desktop, tablet and mobile.

The figures below come from the recorded prototype review. They describe prototype coverage, not current production banking tests; research with real customers is the next step in assessing usability and customer outcomes.

```json
{
  "k": "stats",
  "items": [
    {
      "v": "471",
      "l": "screens and states"
    },
    {
      "v": "4,340",
      "l": "prototype connections"
    },
    {
      "v": "96",
      "l": "journey checks across three devices"
    },
    {
      "v": "145",
      "l": "dialogs and panels"
    },
    {
      "v": "18",
      "l": "component state connections"
    },
    {
      "v": "6",
      "l": "starting points per device"
    }
  ]
}
```

**Before**

```json
{
  "k": "list",
  "items": [
    "**Journeys.** 32 tasks, from opening an account to changing a card PIN, were followed to their final screen on desktop, tablet and phone.",
    "**Connections.** Every link was checked for a valid destination, so no connection leads nowhere.",
    "**Dialogs.** All 145 dialogs and panels were checked for a way to close, cancel or go back.",
    "**States.** Hover, focus and selected states were connected in the component library.",
    "**Fidelity.** Prototype screens were compared pixel by pixel with screenshots of the running portal."
  ]
}
```

The recorded review combined automated journey and connection checks with selected manual walkthroughs at the represented device sizes. These checks concern prototype structure and interaction coverage, rather than customer research or server-side assurance.

How closely the prototype matches

The historical image comparison used a three-per-cent pixel-difference threshold. Intentional omissions of photographs and partner logos affect that comparison. It is evidence about visual correspondence, not a usability, accessibility or customer-trust score.

```json
{
  "k": "dia",
  "name": "fidelity",
  "caption": "Share of screens where fewer than 3% of pixels differ from the portal."
}
```

Validation is useful when it changes the next decision. Comparing flows highlighted inconsistent confirmation, incomplete restoration and progress that did not always describe the conditional journey. These observations inform the evaluation and next iteration.

**After**

```json
{
  "k": "list",
  "items": [
    "**Journeys.** Application, banking and account-management tasks were followed to their final screens across devices.",
    "**Connections.** Links were checked for valid destinations and continuity between screens.",
    "**Dialogs.** Panels and dialogs were checked for a way to close, cancel or return.",
    "**States.** Hover, focus and selected states were connected in the design library."
  ]
}
```

Journey and connection checks were supported by selected manual walkthroughs. This combination makes navigation, dialog exits and interaction states inspectable as part of a task, rather than as isolated screens.

The next quality priorities follow the critical journeys: consistent transaction review, reliable application recovery and progress that follows conditional steps. These connect the prototype review to the improvement plan.


### 13 — Product outcomes & impact

**Before**

The delivered outcome is a working customer-facing frontend with connected application, banking and record-keeping experiences. Customer and business impact must be kept separate from the existence of those capabilities.

The evidence is grouped below: what is implemented, what the recorded prototype review checked, what the design intends to improve and what remains proposed. This avoids treating a complete-looking screen as proof of an outcome.

```json
{
  "k": "ledger",
  "cols": [
    {
      "t": "Implemented",
      "items": [
        "Conditional account-application interfaces",
        "A shared signed-in frame and service navigation",
        "Payments, transfers and purchase interface states",
        "Dashboard, goals, affordability and subscription views",
        "Transaction filtering and PDF export",
        "Responsive desktop, tablet and phone layouts"
      ]
    },
    {
      "t": "Recorded validation",
      "items": [
        "Prototype journey, connection and dialog coverage",
        "Documented interaction-state connections",
        "Historical comparisons with portal screenshots, including stated asset exclusions"
      ]
    },
    {
      "t": "Intended impact",
      "items": [
        "Clearer financial information and service entry",
        "More deliberate review before commitment",
        "More understandable conditional applications",
        "Greater consistency across recurring tasks"
      ]
    },
    {
      "t": "Next iteration",
      "items": [
        "Consistent confirmation and risk-appropriate verification",
        "Reliable application saving, restoration and progress",
        "Further shared interaction components",
        "Accessibility review, profiling and research with customers"
      ]
    }
  ]
}
```

**After**

The result is a coherent customer-facing banking frontend: connected account applications, shared navigation, payment and transfer experiences, financial information and record management across desktop, tablet and mobile.

These capabilities give different services a recognisable structure. The intended customer benefits are clearer information, more deliberate review and continuity between tasks; adoption, satisfaction and business impact have not yet been measured.

```json
{
  "k": "ledger",
  "cols": [
    {
      "t": "Implemented",
      "items": [
        "Conditional account-application interfaces",
        "A shared signed-in frame and service navigation",
        "Payments, transfers and purchase interface states",
        "Dashboard, goals, affordability and subscription views",
        "Transaction filtering and PDF export",
        "Responsive desktop, tablet and phone layouts"
      ]
    },
    {
      "t": "Prototype coverage",
      "items": [
        "Connected task paths across devices",
        "Dialog exits and interaction-state checks",
        "Inspectable navigation and service relationships"
      ]
    },
    {
      "t": "Customer benefits to evaluate",
      "items": [
        "Clearer financial information and service entry",
        "More deliberate review before commitment",
        "More understandable conditional applications",
        "Greater consistency across recurring tasks"
      ]
    },
    {
      "t": "Next iteration",
      "items": [
        "Consistent confirmation and risk-appropriate verification",
        "Reliable application saving, restoration and progress",
        "Further shared interaction components",
        "Accessibility review, profiling and research with customers"
      ]
    }
  ]
}
```

**Before**

The strongest structural outcome is continuity. A shared frame and recognisable interaction patterns give related services a common home. Further component consolidation could reduce repeated implementation, but its development benefit has not been measured.

**After**

Continuity is the strongest structural outcome. Applications, services and records share an interface vocabulary, while common navigation gives customers a stable point of orientation as they move between tasks.

**Before**

The next measurements should test the decisions directly: application completion and abandonment by customer type, successful recovery of saved work, corrections at confirmation, time to complete key tasks, navigation versus search use, and support contact about payments and records. No improvement in those measures is claimed here.

**After**

I would measure application completion and successful recovery, corrections at transaction review, time to complete key tasks and support contact about payments and records. Each measure tests a specific product decision.


### 14 — Reflection & continuous improvement

**Before**

The frontend demonstrates substantial product scope and also makes its next priorities visible. I would judge the next iteration by the consistency and recoverability of critical tasks, rather than by adding more screens.

['The transfer journey shows the amount, the accounts and the reference beside the security code. The beneficiary payment shows less at the same point, and purchases differ from one another: some ask for a code and others complete without one.', 'Customers learn from repetition. When verification changes without an obvious reason, they cannot tell whether a step was skipped or was never needed.']

['Save for Later exists for customers who need more time, and business applicants need it most. The current implementation does not consistently restore every step when they return.', 'Asking someone to repeat completed work undermines the reason for offering to save it.']

['Some application stages do not correspond to the position shown in the progress indicator, because a fixed sequence cannot describe every condition.', 'An inaccurate indicator creates uncertainty about how much remains, and that can contribute to people giving up.']

['Colours and buttons are the most visible form of consistency. The first three findings are all about behaviour, and visual standards alone would not have prevented any of them.']

**After**

The next iteration should deepen the reliability of critical journeys. Consistent confirmation, recoverable applications and accurate progress take priority over expanding the number of services.

['The transfer keeps amount, accounts and reference visible at confirmation. Beneficiary payments and purchases offer an opportunity to carry that clarity across every transaction type.', 'A shared review pattern should make the commitment recognisable while allowing verification to match the risk of the service.']

['Save for Later is especially valuable in business applications, where documents and ownership information may take time to gather. Consistent restoration of every completed step is the priority for making that promise dependable.']

['Progress should follow the same conditions as the application itself. A fixed sequence does not always reflect an additional identity step or director, making a journey-derived indicator the stronger model.']

['Shared behavioural patterns can connect the design language to the reliability of the product: how customers review, correct, save, return and understand system status.']

**Before**

I would also observe first-time applicants completing the conditional journeys, including ownership and identity requirements. That work should test terminology, progress, recovery and review comprehension instead of assuming that technical coverage demonstrates understanding.

**After**

I would observe first-time applicants completing conditional journeys, including ownership and identity requirements, and use that research to refine terminology, progress, recovery and review comprehension. Accessibility checks should run alongside those tasks, covering contrast, keyboard focus and announced feedback.


### 15 — Designed for clarity. Engineered for continuity.

**Before**

The Customer Portal connects the start of a banking relationship with everyday actions and the records that follow. Its value as a frontend lies in making those different tasks part of a coherent experience.

My contribution centred on applications, payments and transfers, the dashboard, shared navigation and responsive behaviour. The case demonstrates how product thinking becomes implementation choices: the order of information, conditional steps, review before confirmation and patterns that remain recognisable across devices.

The next stage is clear: dependable recovery and progress, consistent confirmation, stronger shared components, appropriate service integration and customer research. The standard I would carry forward is an experience in which requirements, interface behaviour and engineering structure support one another.

**After**

Complex banking requirements demand more than a polished interface. They require a coherent experience in which information, interaction and engineering work together.

The eNL Customer Portal demonstrates how connected journeys, responsive architecture and consistent interaction patterns can bring different banking services into one recognisable customer experience.

For me, the central lesson is continuity: carrying product intent from a requirement into the next field, decision and result. That is where interaction design and frontend engineering make complex financial experiences clearer to use and easier to evolve.
