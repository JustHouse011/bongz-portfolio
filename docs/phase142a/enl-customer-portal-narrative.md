# eNL Mutual Bank — Customer Portal

Account opening, everyday banking and financial management, connected through one responsive digital experience.

Editorial approval draft. The local portfolio contains the complete interactive presentation; this document includes the chapter narrative, evidence cards, captions and retained visual references.

## 01 — A unified digital banking experience

The eNL Mutual Bank Customer Portal brings account opening, everyday banking and financial management into one coherent digital experience.

Designed to accommodate personal and business banking requirements, the platform connects complex financial journeys through a consistent, responsive interface architecture.

My role was Frontend Engineer. My contribution focused on frontend engineering, interaction design and translating banking requirements into intuitive, connected customer experiences across desktop, tablet and mobile.

The frontend runs on simulated banking data. The case study follows the product capabilities, the thinking behind them and the evidence available to assess their impact.

Organisation · eNL Mutual Bank

Project · Customer Portal

Industry · Retail and business banking

My role · Frontend Engineer

Responsibilities · Account applications, payments and transfers, dashboard, shared navigation, responsive behaviour

Disciplines · Frontend engineering, interaction design, UX/UI, product thinking, design systems

Technology · React 18, TypeScript, Vite 6, Tailwind CSS 4, React Router 7, Framer Motion, Lucide icons, jsPDF

Platforms · Responsive web: desktop, tablet and phone

Scope · Customer-facing applications, signed-in banking services and shared navigation

## 02 — Complex requirements. One coherent experience.

The central product problem was continuity: customers should be able to move between different banking tasks without repeatedly learning a new interface or losing the context of what they are doing.

Account opening carries a much greater information load than a transfer. The comparison below counts the answers, choices, documents and steps required by each journey, making that difference tangible.

26

things asked of a personal applicant, over 11 screens

69

things asked of a private company, over 22 screens

5

things needed to transfer money between accounts

One answer, choice, document, photograph, code or tick counts as one.

Looking back at the implemented portal, seven connected challenges explain its priorities. The product analysis and trade-offs in this case study are my assessment of the experience, informed by the interface and its requirements.

### Financial information competes for attention

Balances, accounts, activity and actions compete for attention. The dashboard therefore needs a reading order: establish a position, identify the account behind it, understand recent movement and reach the next task. That is an information-hierarchy decision, not simply a choice of card layout.

[Retained interface evidence: home-full]

The reading order moves from financial position to accounts, activity and the next action.

### Opening an account carries real requirements

Identity, contact, address, income and consent requirements cannot be removed by making a form look simpler. Business applications add directors or members, signatories, ownership and supporting documents. The interface has to sequence that complexity and make its dependencies understandable.

[Retained interface evidence: apply-id-type, business-directors]

One decision for a personal applicant

One part of a larger business form

The same pattern carries very different loads. A personal applicant makes a single choice, while the fourth step of a company’s application is itself divided into parts.

### Moving money leaves little room for doubt

A money-movement journey has to keep the source, destination, amount and reference consistent between entry, review and result. Making the commitment explicit is a frontend responsibility; presenting a code field alone is not enough to explain what is being approved.

[Retained diagram: transaction]

Every way of moving money is a version of the same sequence. The interruptions beside the main stages are where trust is won or lost.

### Many services share one portal

The services need a common structure without becoming identical forms. A stable navigation frame and familiar account, amount and result patterns let each service retain its own requirements while belonging to the same product.

### Numbers need interpretation

Balances and transaction lists describe a position; goals, affordability and subscriptions help a customer interpret it. These tools need visible inputs and understandable outputs so the interface supports a decision rather than presenting an unexplained verdict.

### A small screen changes the task

A narrow screen changes how information can be compared and how navigation can remain available. The objective was to preserve the task and its important context, while deliberately changing the form of menus, cards, tables and dialogs.

[Retained interface evidence: accounts, accounts-tablet, accounts-mobile]

Bank Accounts in three arrangements. The actions on each account move from the end of the row to a place under the balance as the space narrows.

### Consistency has to survive growth

Consistency also has an engineering cost. Repeated account selection, code entry and result patterns need a common vocabulary and shared implementation where their behaviour is the same.

## 03 — Designing for moments that matter

I prioritised clarity at the points carrying the most information or consequence: entering an application, understanding a financial position and reviewing a transaction. Product objectives and engineering objectives support the same goal: a recognisable experience that can be maintained as services grow.

### Product objectives

Make a financial position clear

Customers should understand their balances and recent activity before they press anything. This shaped the order of the dashboard and the figures at the top of Transactions.

Keep one coherent experience

Services from PayShap to statements should feel like parts of one bank. They share a frame, a page structure and the same controls.

Make long journeys understandable

An application can be long without being confusing. Each step asks for related information and shows where the customer is in the process.

Give feedback when it matters

A customer should always know whether something worked, what is missing and what happens next.

Support every device properly

A phone should offer the whole portal in a form that suits it. No service is reserved for the desktop.

Bring services together

Paying a person, buying electricity and sending cash are different services that start from the same question: which account should this come from?

### Engineering objectives

Turn requirements into behaviour

Banking rules become interactions: an ID number supplies a date of birth, a low balance stops a transfer, a business type changes what is asked.

Keep navigation in one place

Menu, header, search, notifications and display settings belong to a layout that surrounds every signed-in page.

Handle every state

Empty, incomplete, invalid, waiting and successful states are designed alongside the ideal path.

Adapt through shared rules

One set of breakpoints and a small number of repeated layout patterns control how pages change with width.

Leave room for the next service

A new service should need a route, a page and existing parts, with no change to the frame around it.

These objectives connect the product priorities to concrete interface capabilities: clear information, deliberate actions and continuity across services and devices.

Problem · Objective · What was built

Figures compete for attention · A clear financial position · Four summary figures, account cards and recent activity, in that order

Applications differ by customer · Journeys shaped by requirement · Seven application journeys built on shared steps and fields

Money movement invites error · Deliberate, reviewable actions · Checks before a transfer, a code step and a receipt with the details repeated

Services multiply · One structure for all of them · Thirteen destinations in one menu, with tabs inside the larger services

Raw numbers need meaning · Information a customer can act on · Goals, an affordability check, subscription analysis and an assistant

Screens vary in size · Equal access on every device · A collapsible menu, a phone drawer, and cards and forms that restack

Patterns drift over time · Consistency that can be maintained · A shared layout, reusable components and one source for validation messages

## 04 — Product strategy & customer intent

Product strategy starts with what customers need to accomplish and the requirements that shape each task. Accounts, recipients and records connect services that might otherwise become isolated screens.

For each service, I considered the customer intention, the information required, the account involved and the record produced at the end. Comparing those relationships reveals where a common pattern is useful and where the task genuinely needs to differ.

[Retained diagram: needs]

Six customer intentions, the information each one depends on and the place in the portal that answers it.

### What the requirements have in common

Accounts, recipients and records connect much of the product. A customer needs to know which account funds an action, who or what receives it, and where the result can be found later. Those relationships provide a more durable structure than organising each page in isolation.

They also give individual controls a purpose. An account selector needs a balance; a transfer needs a recognisable reference; a saved beneficiary reduces repeated entry. The value of a control comes from the decision it supports, not from its visual consistency alone.

[Retained diagram: services]

Accounts sit at the centre of the service model. Everything else either draws from them, describes them or records what happened to them.

### Application requirements depend on who is applying

Account opening adds conditional dependencies: customer type, identity document and business type change the questions and the path. Those rules shape the sequence, the information requested and the progress a customer needs to understand.

### Setting priorities

The prioritisation follows task criticality and the consequences of uncertainty. Applications, financial position and money movement form the foundation. Purchases and insight tools extend it, while records and settings support continuity across the whole experience.

## 05 — From requirements to experience

I treated design judgement and frontend implementation as connected work. A layout question often depends on state; a component question often exposes a product requirement.

I worked from an existing interface foundation and the wider team’s product direction. My frontend work connected screens through routes and shared navigation, implemented form rules and feedback, and adapted the experience across desktop, tablet and mobile.

[Retained diagram: process]

How the parts of the work connect. Validation sends questions back to the beginning, so the last step is never quite the end.

Shared product decisions and banking rules shaped the implementation. Within my remit, I translated those requirements into the sequence of questions, conditional fields, validation and feedback. This kept product intent connected to the behaviour customers encounter.

Requirements, experience architecture and implementation informed one another. A conditional field changes a journey; a confirmation needs the right information in state; a responsive layout must retain the context of the task.

The transfer flow illustrates that relationship. Two accounts, an amount and a reference make a simple layout. The product judgement lies in what must be checked, what must be repeated for review and how the result remains understandable afterwards.

## 06 — One architecture. Connected services.

The portal has two related contexts: becoming a customer and banking as a signed-in customer. They need different entry points, but a clear transition between them.

Public entry and signed-in services share a clear route structure. The diagrams show how the working frontend connects services and journey states around those two contexts.

[Retained diagram: ia]

The structure of the portal. Filled items sit in the main menu. Outlined items are reached from inside an area or through their own address.

### Navigation

The signed-in frame uses stable destinations, with tabs for variations inside larger services such as Payments and Buy. This keeps the primary menu predictable while giving related tasks a local home.

Account rows provide another entry to the same services through Pay, Transfer, Buy and Manage actions. That allows task selection to begin from an account view without introducing a competing service structure.

[Retained interface evidence: home-menu-open]

The menu opened. Thirteen names, all visible at once, with the current page marked.

[Retained interface evidence: c-menu]

The second route: four menus on every account, which start from the money and lead to the same services.

### Registration

Personal and business registration share an application pattern and diverge where the requirements do. Identity and contact steps recur; business journeys extend into directors or members, company details, documents, signatories, ownership and review.

[Retained diagram: registration]

Two applications, one skeleton. The steps that identify a person follow the same pattern in both journeys.

### Authentication

Login and recovery sit together on the public side. A route guard and shared layout organise signed-in views, keeping navigation and common tools consistent across services.

[Retained diagram: authentication]

Login, recovery and the route guard that separates public pages from the portal.

[Retained interface evidence: login-desktop]

Login keeps to two fields and two ways out: reset the password, or open an account.

### Paying someone

Recipient type determines the payment fields. A saved beneficiary already has banking details, a new beneficiary needs them collected, and a public biller requires its reference. The frontend presents those differences within a recognisable payment sequence.

[Retained diagram: payment]

The recipient decides the route. Details entered once for a new beneficiary shorten every later payment.

### PayShap

PayShap is presented as register, send, request and receive tasks, with explanations beside the forms. Grouping the tasks gives the feature an understandable place in Payments instead of adding another navigation model.

[Retained diagram: payshap]

Four tasks and what each one needs.

### Everyday purchases

Purchases begin with an account and end with an outcome appropriate to the service. Electricity needs a token, a voucher needs a code, and other purchases need their own confirmation details. A common result pattern should emphasise what the customer needs to take away.

[Retained diagram: buy]

One page, different requirements. The result is shaped by what the customer needs to take away: a token, a voucher code or a ticket.

### Exploring accounts and finding records

Transactions, statements and documents answer different record-keeping questions. Transactions combine search and filters with PDF export; statements are organised by account and year; customer documents sit with the profile.

[Retained diagram: records]

Three questions about the past, each with its own route.

## 07 — My Role & Contribution

My responsibility combined frontend engineering with interaction design judgement: turning banking requirements into connected applications, payment and transfer experiences, dashboard views and responsive navigation.

The wider product team and the bank provided shared direction and banking rules. I built on that foundation through application architecture and interface behaviour: deciding how information, routes, conditional logic and feedback work together within my frontend remit.

[Retained diagram: contribution]

How design experience becomes engineering decisions. Each row ends in something that can be seen in the portal.

### Account applications

In account applications, I worked on pacing and conditional paths. Customer type, document type and business requirements affect what follows. Deriving date of birth from a South African ID is a concrete example of reducing repeated input while keeping related information consistent.

[Retained interface evidence: apply-wide, apply-mobile-id]

Desktop: guidance beside the form

Phone: the form on its own

The same application at two widths. On a desktop a panel explains approval, documents and data protection. On a phone the form takes the whole screen.

### Payments and transfers

In payments and transfers, I focused on the moments around commitment: account and amount checks, the reference, code-entry behaviour, confirmation and result messages. The implemented transfer repeats the relevant details for review instead of asking the customer to rely on memory.

### Dashboard and shared frame

The dashboard and shared frame shape repeated use of the portal. My work covered the ordering of information, collapsed and expanded navigation, the phone drawer and the predictable placement of page titles and shared tools.

### Responsive behaviour

Responsive implementation required decisions about priority and form. Menus become drawers, paired fields restack, tabs may scroll, and account actions remain visibly associated with their account. These changes preserve the task rather than merely reducing the size of the desktop layout.

## 08 — The decisions behind the experience

Six decisions connect the product’s requirements to its interface behaviour. Together they show how information hierarchy, navigation, review, responsiveness and feedback support a coherent banking experience.

Give the dashboard an order

Challenge

Position, account detail and frequent actions compete for the first screen.

Design response

Prioritise financial position, then accounts and activity, with actions and supporting information beside them.

Trade-off

An action-first layout could favour repeat tasks. It would also ask customers to act before reviewing their position; display preferences offer some flexibility.

My contribution

Dashboard layout, information hierarchy and responsive frontend behaviour.

In use

Desktop and phone layouts retain the same information priority: financial position first, then accounts, activity and actions.

Next opportunity

Test time to find a balance or start a task, and how customers use display preferences.

Desktop: information left, action right

Phone: position still first

The narrower column supports the first without interrupting it. On a phone there is only one column, so the order has to do all the work.

Keep one flat menu and organise inside the page

Challenge

A broad service set needs a stable place without creating a separate navigation model for each page.

Design response

Keep primary destinations stable and organise related payment and purchase variations inside their pages.

Trade-off

A shorter grouped menu would hide destinations behind category names. A flat menu is longer, but makes the available services visible.

My contribution

The shared menu/header and their expanded, collapsed and phone-drawer behaviour.

In use

The same destinations remain available across widths, while related tasks share the service page and its navigation frame.

Next opportunity

Test discoverability, navigation versus search use and the paths taken to complete common tasks.

Six ways to pay, one page

Search finds people and transactions

Tabs keep related payments together. Search gives customers who know what they want a direct route.

Ask for confirmation before a transfer

Challenge

A transfer can contain plausible details and still name the wrong account or amount.

Design response

Use the code step for review as well as confirmation, repeating source, destination, amount and reference before progression.

Trade-off

A shorter flow reduces reading but removes an opportunity to spot a mistake. The interaction cost has to be justified by the consequence of the task.

My contribution

Frontend transfer checks, code entry, confirmation and result feedback.

In use

The transfer demonstration repeats the same facts during entry, at confirmation and in the result.

Next opportunity

Observe corrections before confirmation, comprehension of the summary and abandonment at this point.

Say what should happen

Check it, then approve

Keep the result

The same amount, accounts and reference appear at every stage, so there are two chances to notice a mistake before anything moves.

Change the form of the menu, and keep its contents

Challenge

A persistent desktop menu consumes too much of a narrow screen.

Design response

Change how navigation opens while preserving its names, order and destinations.

Trade-off

Keeping the complete service set in a drawer gives content more room, at the cost of an extra action to open navigation.

My contribution

Responsive layout and menu behaviour across desktop, tablet and phone.

In use

The navigation demonstration preserves the service set while changing the menu into its narrow and drawer forms.

Next opportunity

Test whether first-time and returning customers can locate the same service after changing device.

Tablet: a narrow strip

Phone: out of the way

Phone: opened on request

The content gains the full width of the phone, and the complete menu is one press away.

Repeat the interaction, and change the content

Challenge

Account selection, amount entry, code entry and results recur across services.

Design response

Use recognisable interaction patterns, while letting task-specific fields and explanations differ.

Trade-off

Shared patterns reduce variation, but need enough flexibility for service-specific fields and outcomes.

My contribution

These interaction patterns in the payment and transfer journeys.

In use

Account selection and result patterns recur across services. Consolidating their page-level implementations is the next maintainability priority.

Next opportunity

Evaluate consistency of error recovery and the maintenance effect of consolidating the highest-risk repeated patterns.

Choosing an account

The same choice, buying electricity

The account picker always shows a balance, because the next question is how much.

Design the state between start and success

Challenge

Incomplete forms, empty results and interrupted applications are normal task states.

Design response

Make missing information and recovery paths visible, rather than designing only the first and successful screens.

Trade-off

More feedback can help recovery but can also overload a step; messages need to explain the specific problem and the next action.

My contribution

Validation and feedback in applications, payments and transfers.

In use

Validation summaries identify what remains, field messages locate the issue, and empty states explain why no information is shown.

Next opportunity

Test whether customers recover without losing work, and whether the messages make the next step clear.

What is missing, and where

Nothing found, said plainly

A summary tells the customer how much is left, and the message beside the field tells them where to look. An empty result gets its own explanation.

## 09 — Banking through the customer’s eyes

A banking relationship moves from joining the bank to understanding a financial position, making decisions and keeping records. These seven connected journeys show how the interface supports each intention.

Becoming a customer

From the first visit to a submitted application

[Retained interface evidence: landing]

The public side of the portal uses eNL purple at full strength. After login the colour steps back and the figures take over.

Opening an account

Personal and business applicants begin with the same intention, but need different identity, business and ownership information. Related questions are grouped into steps, with explanations close to the point of entry.

Following the right path

Conditional application logic changes what follows. Field checks, upload feedback and a date of birth derived from a South African ID keep related information consistent.

Reaching review

A common application structure carries each applicant towards review and consent, while allowing the requirements of the path to differ.

[Retained interface evidence: apply-account, apply-id-type, apply-id, apply-face, apply-about, apply-income, apply-done]

Choose an account

Choose a document

Prove identity

Face check

Personal details

Income

What happens next

Seven moments from a personal application. The last one matters as much as the first: it sets out the review, the notification and when banking can begin.

### When the customer is a company

Business applications carry the most involved requirements. Directors or members, signatories and beneficial owners have separate information and documents. The interface groups these into manageable sections and provides review before consent, so each requirement has a clear place in the journey.

[Retained interface evidence: business-directors, business-owners, business-review]

Directors, in numbered parts

Who owns the company

Review and correct

Review comes before consent, so a customer can return to ownership or business details before accepting the terms.

[Retained interface evidence: apply-tablet, apply-mobile-about, progress-saved]

Tablet

Phone

Save for later

On a phone, paired fields stack and buttons take the full width. Save for Later remains available within the application.

Understanding your finances

Balances, accounts, cards and recent activity

Understanding the position

The dashboard establishes a financial overview before account-level details and actions. A customer can move from the summary to the account and service they need.

Keeping context

Repeated cards and rows connect balances, recent activity and contextual actions. Persisted display choices allow the dashboard presentation to adapt to individual preferences.

Across devices

Responsive information order keeps the financial position prominent as the layout changes from desktop to mobile.

[Retained interface evidence: home-full]

Purple is reserved for accounts and primary actions, so the eye finds money first and buttons second.

[Retained interface evidence: accounts, accounts-mobile]

Accounts grouped by purpose

Each account as its own card

On a desktop the actions sit at the end of the row. On a phone they move under the balance, where they are easier to reach and clearly belong to one account.

[Retained interface evidence: cards, card-limits]

Cards and their controls

Daily limits in one dialog

Cards follow the same row and action pattern as accounts. Limits for cash, shops and online purchases are set together, so a customer can weigh one against another.

Moving money

Transfers, beneficiaries and bills

Moving money deliberately

Own-account transfers, beneficiaries and billers need different details. Recipient-specific fields sit within a familiar sequence, so the task changes without losing its structure.

Reviewing the commitment

Account, amount and reference checks support progression. The transfer repeats those details at confirmation, allowing the customer to review the instruction alongside code entry.

Understanding the result

Result states carry the relevant transaction information forward, connecting the action with a record of what the interface has completed.

[Retained interface evidence: transfer-form, transfer-check, transfer-done]

Two accounts, one amount

The facts, beside the code

A receipt with a reference

A transfer between the customer’s own accounts. Nothing is approved without being shown again first.

[Retained interface evidence: payments, payments-mobile]

Saved beneficiaries

The same list on a phone

Last payment dates are useful context: they tell a customer whether this month’s payment has already gone.

[Retained interface evidence: pay-amount, pay-code, pay-done]

Amount

Security code

Confirmation

Paying someone on the list takes an amount and a code. The name and account appear with the amount, so the recipient is checked before the money is committed.

[Retained interface evidence: beneficiary-new, bill]

Adding a beneficiary

Paying a bill

The two forms look related and ask for different things. A beneficiary needs banking details, while a listed biller needs only the customer’s reference.

PayShap

Paying a mobile number in place of an account number

Paying with a mobile number

PayShap introduces an alternative to account-number-based payments. Register, send, request and receive tasks sit together inside Payments, with explanations beside the forms.

Keeping the task clear

Task tabs reveal the appropriate fields and interface checks. Each task has its own result dialog while retaining the structure of the surrounding service.

[Retained interface evidence: payshap-register, payshap-send, payshap-request, payshap-receive]

Register a ShapID

Send money

Request a payment

Receive money

Four tasks with one layout. The form comes first for customers who know PayShap, and the explanation is there for those who do not.

[Retained interface evidence: payments-tablet, payshap-mobile]

Six payment tabs on a tablet

Request to pay, on a phone

PayShap sits beside the other ways to pay. On a phone the tabs scroll and the form keeps the full width. Paying by mobile number belongs on a mobile screen, so this version carries particular weight.

Everyday banking services

Electricity, airtime, vouchers and cash

Buying what is needed

Electricity, airtime, vouchers and cash services share familiar account and amount patterns, while collecting the information each purchase requires.

Making the output useful

The result gives prominence to the token, voucher code or transaction detail needed afterwards. Cash-sending code presentation includes copy and share affordances.

[Retained interface evidence: electricity, electricity-code, electricity-done]

Choose a value and a meter

Approve the purchase

Use the token

Buying prepaid electricity. The token is set apart because it has to be read aloud, copied or typed into a meter.

[Retained interface evidence: voucher-done, airtime-done, lotto]

Voucher code

Airtime receipt

Lotto entry

One result pattern adapts to what was bought. A voucher shows a code. Airtime goes straight to the phone, so the receipt is enough.

[Retained interface evidence: send-code, send-code-mobile]

Sent, with everything needed to collect it

Ready to share

Sending cash through Becha. The collection code is larger than anything else on the page, and the conditions sit directly beneath it.

Financial insights

From stored figures to a decision

Making sense of the numbers

Goals, recurring expenses and affordability views connect financial figures to a question the customer can act on. Inputs and explanations remain visible beside the result.

Explaining the calculation

Goal and affordability calculations run in the browser; subscription views organise recurring costs. The assistant offers prepared responses, complementing the information tools with a conversational entry point.

[Retained interface evidence: afford]

The affordability check. The inputs stay on screen beside the verdict, so a customer can change the price and see the answer move.

[Retained interface evidence: goals, goal-new]

Progress towards something specific

Naming a goal

“R3 500 needed” is easier to act on than “65% complete”. The card shows both and gives the amount its own panel.

[Retained interface evidence: subscriptions, assistant]

Recurring payments in one view

Questions in plain language

Subscriptions collects small recurring amounts that are easy to miss in a statement. The assistant demonstrates, with prepared replies, how a customer could ask for the same information in conversation.

Banking records and documents

Finding and keeping the evidence

Finding the right record

A customer may remember a name, an amount or a month. Transaction search and combined filters support those different ways of finding an entry.

Keeping the evidence

Transaction PDF export supports retaining a result. Account-and-year statement navigation and profile documents provide separate routes to other records; statement download remains a completion priority.

[Retained interface evidence: transactions, transactions-mobile]

Search, types, categories, dates and totals

The same record on a phone

Income, expenses and current balance stay above the list, so a long record still has a summary. On a phone the tools come first, then the totals, then the list.

[Retained interface evidence: statements, documents]

Statements by account and year

Documents in the profile

A statement belongs to an account. A tax certificate belongs to a person. Each is kept where the customer would expect to look for it.

## 10 — A scalable design language

The bank interface uses its own visual language: purple for identity and primary actions, pale surfaces, fine borders and restrained supporting colour. Consistency should make important information easier to recognise without making every screen identical.

The design library is retrospective design system documentation based on the original product interfaces. Its figures describe library coverage, distinct from the production component count.

45

design library components

129

variants and states

165

variables

33

styles

31

icons

### Colour

eNL purple, #662E91, anchors identity, selection and primary actions; pale lilac, #F0EAF4, provides quieter emphasis. Green, amber and red communicate status and transaction meaning. A darker set of colour roles provides a foundation for theme development.

[Retained interface evidence: ds-colour-light, ds-colour-dark]

Light theme roles

Dark theme roles

Colours are named after their role. The same role can then hold a different value in each theme without a component having to change.

[Retained interface evidence: ds-gradient]

A single diagonal gradient distinguishes account cards and avatars from every flat surface around them.

### Typography

The product uses Inter Extra Light, with different base sizes for public and signed-in pages. Type hierarchy separates balances, page titles, labels and supporting text, giving each level a consistent role across the interface.

[Retained interface evidence: ds-type-public, ds-type-portal]

Before login

After login

Two related scales. The public side speaks at up to 60 pixels, and the portal rarely needs more than 31.

### Spacing, shape and depth

Spacing, cards, tabs and elevation create a recognisable hierarchy. A dialog needs a stronger separation from the page than a card; a compact action should not compete with the account information it serves.

[Retained interface evidence: ds-space, ds-elevation]

Spacing and corner radii

Elevation

A small set of values accounts for most of the portal’s rhythm.

[Retained interface evidence: ds-icons]

Line icons from one family. Their weight matches the light type beside them, and the open menu pairs each one with its name.

### Components

The library groups interface patterns by purpose: actions, navigation, inputs, data, feedback and onboarding. State coverage matters alongside appearance, because required, error, empty, selected and completed states explain how a task can continue.

[Retained interface evidence: c-button, c-nav, c-field, c-option, c-tab, c-otp, c-step, c-upload, c-amount, c-validation]

Buttons

Menu items

Text fields

Option cards

Pill tabs

Security code

Progress steps

Uploads

Amount fields

Validation messages

Red and orange buttons exist for two specific moments: cancelling a card and blocking one. Almost everything else is purple or quiet.

[Retained interface evidence: c-account, c-row]

Account cards

Transaction rows

The two most repeated pieces of data in the portal. Both make the amount the easiest thing to find.

[Retained interface evidence: c-goal, c-modal]

Goal cards

Dialogs

The wording of a dialog follows its consequence. Blocking a card explains that it can be undone, and cancelling one says plainly that it cannot.

[Retained interface evidence: c-search]

Search includes its empty and unsuccessful states, because both are common and neither should feel like an error.

### Responsive patterns

Responsive patterns preserve the meaning of a component as its form changes. Navigation narrows or becomes a drawer; cards and fields restack; shared controls retain familiar labels and states. Together, foundations and reusable patterns provide a vocabulary for consistent implementation and future extension.

[Retained interface evidence: c-header, c-sidebar]

Header: dashboard, inner page and phone

Menu: collapsed, open and drawer

The same content in different containers. Documenting the forms together makes the rule between them visible.

## 11 — Design to Code

React and TypeScript connect the product’s design principles to working interface behaviour. A shared application frame provides continuity; service components handle their own data, conditions and task states.

Layer · Technology · What it does here

Interface · React 18 with TypeScript · Pages, shared components and typed data for accounts, beneficiaries and transactions

Build · Vite 6 · Local development and production bundles

Styling · Tailwind CSS 4 with CSS variables · Responsive utilities over named colour, type and radius tokens

Routing · React Router 7 · Public and protected routes, with a shared layout for signed-in pages

Motion · Framer Motion · Page transitions and small responses to touch and hover

Icons · Lucide · One line-icon family across menus, actions and messages

Documents · jsPDF · Transaction exports generated in the browser

### Application architecture

Public routes hold entry, applications and login. Signed-in views share a guard and layout. The layout owns navigation and common tools, allowing service pages to focus on their own content and interactions.

[Retained diagram: app]

The path from an address to a page. Everything above the service pages is written once.

The current address determines the title, breadcrumb and selected destination. Keeping these concerns in the shared frame reduces the need for each service to reproduce navigation behaviour.

### Interaction architecture

Transactions are modelled as named interface states rather than unrelated pages. A transfer moves through entry, review/code and result. Validation controls progression from the current state and keeps incomplete combinations from advancing in the interface.

[Retained diagram: transfer-states]

The transfer journey as states. Four checks run in order, and the first one that fails explains itself.

Applications apply conditional rules at a larger scale. Customer, document and business types alter the path, while shared fields and validation messages keep recurring requirements consistent.

### State management

Global interface concerns use React Context for signed-in state and display preferences. Forms, tabs and dialogs retain local state where it belongs to one task. Preferences are persisted in the browser.

[Retained diagram: state]

Three scopes of state. Preferences, dashboard choices and saved applications are kept in the browser between visits.

React Context and local task state manage the frontend experience. Authoritative authentication, authorisation and transaction processing belong to backend services; live integration would also require a data layer for caching, refresh and service-error handling.

### Responsive engineering

The product uses 640, 768 and 1,024-pixel layout boundaries. At 768 pixels the menu leaves the content area and becomes a drawer. Other adaptations depend on the content: cards restack, tabs can scroll and page tools move to preserve useful working space.

[Retained diagram: responsive]

The frame at three sizes. The menu, the columns and the page tools each respond in their own way.

[Retained interface evidence: accounts-tablet, payments-mobile, transfer-mobile]

Tablet: actions wrap inside the row

Phone: tabs scroll sideways

Phone: accounts stack

Different content needs different responses. Tabs can scroll because only one is in use at a time. Accounts stack because both must be visible while choosing.

### Personalisation

The display panel stores theme, density, menu, dashboard and text-size preferences as typed settings applied through the document root. Components respond to the settings without needing a separate preference implementation on each page.

[Retained interface evidence: c-customise]

Theme, layout, widgets and text size. Four text sizes change the base from which the rest of the portal is measured.

### Maintainability

Reuse is already visible in the shared layout, repeated data components and validation messages. It is less complete in page-level account pickers, code inputs and result dialogs, which still have parallel implementations.

Consolidating account selection, code entry and result behaviour into shared components would let a change to a critical interaction carry through to every service that uses it.

### Design-to-code alignment

Role-based colour tokens connect design intent to the frontend. Aligning repeated values and interaction components would strengthen that connection, so visual and behavioural changes can be maintained together.

### Performance and accessibility

Native form controls, adjustable text and restrained transitions support accessibility. The next quality review should test contrast, keyboard focus and announced feedback alongside page loading and performance.

## 12 — Validation & Quality Assurance

Quality assurance asks whether a journey connects, whether its states make sense and whether customers can recover or leave a dialog. The connected prototype makes these behaviours available for exploration across desktop, tablet and mobile.

The figures below come from the recorded prototype review. They describe prototype coverage, not current production banking tests; research with real customers is the next step in assessing usability and customer outcomes.

471

screens and states

4,340

prototype connections

96

journey checks across three devices

145

dialogs and panels

18

component state connections

6

starting points per device

[Retained diagram: coverage]

Every dot is one journey completed from start to finish on one device.

### What was checked

**Journeys.** Application, banking and account-management tasks were followed to their final screens across devices. · **Connections.** Links were checked for valid destinations and continuity between screens. · **Dialogs.** Panels and dialogs were checked for a way to close, cancel or return. · **States.** Hover, focus and selected states were connected in the design library.

Journey and connection checks were supported by selected manual walkthroughs. This combination makes navigation, dialog exits and interaction states inspectable as part of a task, rather than as isolated screens.

The next quality priorities follow the critical journeys: consistent transaction review, reliable application recovery and progress that follows conditional steps. These connect the prototype review to the improvement plan.

## 13 — Product outcomes & impact

The result is a coherent customer-facing banking frontend: connected account applications, shared navigation, payment and transfer experiences, financial information and record management across desktop, tablet and mobile.

These capabilities give different services a recognisable structure. The intended customer benefits are clearer information, more deliberate review and continuity between tasks; adoption, satisfaction and business impact have not yet been measured.

Implemented

Conditional account-application interfaces · A shared signed-in frame and service navigation · Payments, transfers and purchase interface states · Dashboard, goals, affordability and subscription views · Transaction filtering and PDF export · Responsive desktop, tablet and phone layouts

Prototype coverage

Connected task paths across devices · Dialog exits and interaction-state checks · Inspectable navigation and service relationships

Customer benefits to evaluate

Clearer financial information and service entry · More deliberate review before commitment · More understandable conditional applications · Greater consistency across recurring tasks

Next iteration

Consistent confirmation and risk-appropriate verification · Reliable application saving, restoration and progress · Further shared interaction components · Accessibility review, profiling and research with customers

### What it changes for the product

Continuity is the strongest structural outcome. Applications, services and records share an interface vocabulary, while common navigation gives customers a stable point of orientation as they move between tasks.

### What I would measure

I would measure application completion and successful recovery, corrections at transaction review, time to complete key tasks and support contact about payments and records. Each measure tests a specific product decision.

## 14 — Reflection & continuous improvement

The next iteration should deepen the reliability of critical journeys. Consistent confirmation, recoverable applications and accurate progress take priority over expanding the number of services.

Confirmation should mean the same thing everywhere

The transfer keeps amount, accounts and reference visible at confirmation. Beneficiary payments and purchases offer an opportunity to carry that clarity across every transaction type. · A shared review pattern should make the commitment recognisable while allowing verification to match the risk of the service.

Define one confirmation pattern that always states what is being approved, and let the level of authentication follow the risk of the transaction.

Saved applications have to come back whole

Save for Later is especially valuable in business applications, where documents and ownership information may take time to gather. Consistent restoration of every completed step is the priority for making that promise dependable.

Treat an application as a draft with its own structure, restore each stage reliably and check earlier answers when the customer resumes.

Progress should describe the real journey

Progress should follow the same conditions as the application itself. A fixed sequence does not always reflect an additional identity step or director, making a journey-derived indicator the stronger model.

Derive the indicator from the state of the journey, so that a visa step or a second director changes the count as it changes the path.

A design system should govern behaviour

Shared behavioural patterns can connect the design language to the reliability of the product: how customers review, correct, save, return and understand system status.

Extend the system to cover confirmation, conditional authentication, multi-step progress, saving and recovery, errors, system status and accessibility in critical journeys.

### What I would do differently

I would define shared transaction and application states before extending individual services. Consolidating confirmation, account selection, code entry and result patterns would address repeated sources of drift rather than fixing each page separately.

I would observe first-time applicants completing conditional journeys, including ownership and identity requirements, and use that research to refine terminology, progress, recovery and review comprehension. Accessibility checks should run alongside those tasks, covering contrast, keyboard focus and announced feedback.

### What the project taught me

The project reinforced where design judgement and engineering discipline meet: in the continuity of a task, the meaning of its states and the customer’s ability to correct a decision before continuing.

## 15 — Designed for clarity. Engineered for continuity.

Complex banking requirements demand more than a polished interface. They require a coherent experience in which information, interaction and engineering work together.

The eNL Customer Portal demonstrates how connected journeys, responsive architecture and consistent interaction patterns can bring different banking services into one recognisable customer experience.

For me, the central lesson is continuity: carrying product intent from a requirement into the next field, decision and result. That is where interaction design and frontend engineering make complex financial experiences clearer to use and easier to evolve.

Open an account

Choose a Becha or Nala account.

Say which document will prove identity.

Enter the ID number once. It also supplies the date of birth.

Match a face to the document.

Add the personal details that remain.

Submitted, with the next steps in order.

Transfer money

Choose both accounts, an amount and a reference.

Read the details again, then enter the code.

The transfer is complete, and the receipt says how.

Request with PayShap

Link a mobile number to an account.

Ask someone for an amount and say what it is for.

Share a ShapID to be paid directly.

Buy electricity

Choose an account, a value and a meter.

Approve the purchase.

Take the token to the meter.

Find a record

Start with the full history and its totals, then search or narrow it.

Choose an account and a year for a monthly statement.

Find tax certificates and agreements in the profile.

### The portal in a pocket

[Retained interface evidence: login-mobile, home-mobile, payments-mobile, accounts-mobile, payshap-mobile, send-code-mobile, transactions-mobile, goals-mobile]

Login

Dashboard

Payments

Accounts

PayShap

Cash sent

Transactions

Goals

Eight screens from one phone. Each keeps its title, tools and menu button in the same place, so moving between services never means finding your way again.

### One visual language

[Retained interface evidence: ds-gradient, c-account, c-otp]

Accounts

Account cards

Approval

Three small parts that carry the identity of the portal: the colour of an account, the card that holds it and its shared code-entry pattern.

[Retained interface evidence: transactions, payments-tablet, send-code-mobile]

Three moments on three devices: reviewing a month, choosing who to pay, and sharing a code for cash.

## Retained ownership scene

Interface foundation — Starting point for implementation

Customer Portal — The working front end. Frontend Engineer: account applications, payments and transfers, the dashboard, shared navigation and responsive behaviour.

Design system — Retrospective interface documentation.

## Closing statement

Designed for clarity. Engineered for continuity.
