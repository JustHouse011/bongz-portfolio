"""Phase 13.7: the senior editorial reconstruction of the eNL x Qalo CRM study, written to story.json.

Every fact here comes from the approved Phase 13.3 text and its evidence register (docs/phase133-crm-*.md), or from the
Figma integrity record (Qalo-CRM-source/phase132e/check-f.json) for the library counts. Decisions are marked by their
basis: recorded in the repository or code, or my retrospective account. Run from the project folder: python scripts/phase137/build.py
"""
import json, os, struct

OUT = 'src/case-studies/enl-qalo-crm/story.json'
FOLDER = 'src/case-studies/enl-qalo-crm/assets/story/'

def p(text): return {'k': 'p', 'text': text}
def h(text): return {'k': 'h', 'text': text}
def lead(text): return {'k': 'lead', 'text': text}
def scene(name): return {'k': 'scene', 'name': name}
def fig(layout, ids, caption): return {'k': 'fig', 'layout': layout, 'items': [{'id': i} for i in ids], 'caption': caption}
def table(head, rows): return {'k': 'table', 'head': head, 'rows': rows}
def chapter(cid, n, nav, title, tone, blocks): return {'id': cid, 'n': n, 'nav': nav, 'title': title, 'tone': tone, 'blocks': blocks}

chapters = [
 chapter('pitch', '01', 'The pitch', 'Two organisations. Distinct missions. One unified digital ecosystem.', 'warm', [
  lead('eNL Mutual Bank delivers accessible financial products and banking services. Qalo Ya Afrika connects individuals and stokvels with entrepreneurs and businesses seeking capital to expand across economic sectors, supporting shared economic growth and job creation.'),
  p('The organisations have complementary but distinct missions. Their staff need a consistent way to manage relationships, conversations and enquiries while keeping their operational requirements, brand identities and workspace access separate.'),
  p('I designed and built a multi-workspace CRM frontend around shared design foundations, reusable components and consistent interaction patterns. Common relationship-management functions sit alongside organisation-specific capabilities, role-based permissions and controlled workspace access. Authorised core banking capabilities remain exclusive to eNL; backend enforcement remains outside the delivered frontend scope.'),
  p('The design and engineering challenge was to create one CRM ecosystem for distinct operational requirements, identities and journeys without unnecessary complexity or compromised organisational boundaries.'),
 ]),
 chapter('product', '02', 'The product', 'The finished experience', 'cinema', [
  p('Before the decisions, the product: the same application, opened for each organisation. Switch between them, or drag the divider to compare.'),
  scene('workspace'),
  p('What changes between the two is identity: logo, colour, vocabulary and the modules each organisation needs. What stays is the structure people learn once.'),
  scene('gallery'),
  p('The same structure carries from the support desk to a tablet and a phone.'),
  scene('responsive'),
 ]),
 chapter('challenge', '03', 'The challenge', 'Understanding the challenge', 'grey', [
  p('Customer support here is several connected jobs: answering customers, resolving issues, keeping product information correct, watching live activity, and administering people and access. Spread across separate tools, those jobs fragment information. Placed in one application for two organisations, they carry a different risk: an interface that flattens both brands into something generic, or one that splits into two products costing twice as much to build, test and learn.'),
  h('What had to hold at the same time'),
  {'k': 'list', 'items': [
   '**Two organisations.** A banking institution and a platform for shared economic growth, each with distinct objectives and journeys. Common CRM functions share a foundation; authorised core banking capabilities remain exclusive to eNL. Qalo retains its own contacts, enquiries and organisation-specific modules.',
   '**Different responsibilities.** An Administrator, a Supervisor, a Support Agent and a Viewer need different tools from the same screens.',
   '**Dense operational information.** Queues, conversations, records, statuses and charts have to stay readable across a working day.',
   '**One codebase.** Shared structures were the only way to stop two workspaces from becoming two applications as the product grew.',
  ]},
  scene('complexity'),
  p('The constraints were as real as the requirements. The CRM is a frontend. No backend was connected during this work, production authentication was left for the backend engineer to specify, and the access rules run in the browser. Anything the interface says about access is therefore a display of permissions, and I designed it to be honest about that.'),
  p('Within that scope, success meant something specific: a complete and consistent frontend for both organisations and all four roles, verified by automated tests, and handed over in a state another engineer could continue.'),
  fig('wide', ['shell-compare'], 'One shell in both workspaces, light and dark themes, from the running CRM'),
 ]),
 chapter('ownership', '04', 'My role', 'What I owned', 'warm', [
  p('My role was Senior UX/UI Developer & Frontend Engineer. In practice I owned the experience from its structure to its running code: I decided how the product was organised, designed its interface and built it.'),
  p('I owned the UX architecture: the module structure of both workspaces, the navigation and the way it changes with a person’s role, and the entry experience. I designed the multi-brand interface so that two identities could sit on one component geometry. I also designed the operational patterns people use all day: taking over and transferring conversations, editing products without leaving the catalogue, managing agents and their access, and reading reports.'),
  p('I then built those decisions in React and TypeScript. The shared shell is my work, as is the workspace context that tells every screen which organisation and person it serves. So are the standard form controls, tabs, dialogs, fly-outs, cards and tables, and the responsive patterns for tablet and phone.'),
  p('The work did not arrive as one specification. The product grew a module at a time: the redesigned sign-in for both organisations, Qalo’s orders, a shared applications and enquiries workspace, eNL’s accounts, banking products and complaints, then agents, departments and reports. Each addition was a chance for the two workspaces to drift apart, so I consolidated as I went. I removed the standalone saved-reply pages, introduced standard form controls and unified the dashboard headers across both organisations.'),
  p('Owning the frontend meant owning its quality. I debugged runtime defects and wrote and maintained the browser test suite. Before handover I refactored the architecture as a whole so that shared structures were genuinely shared: 57 files changed and about 2,250 lines removed.'),
  p('My responsibility ended at the browser. Production authentication was to be specified by the backend engineer, and backend services and the enforcement of security rules were outside my scope. My part of that collaboration was a clean boundary: no credentials in the frontend, access checks marked in the code as an interface simulation that a server must enforce, and configuration notes stating what the backend still had to provide.'),
  scene('chain'),
 ]),
 chapter('architecture', '05', 'Architecture', 'One structure, two identities', 'white', [
  p('The central product decision was to treat the organisations as data rather than as code. A registry describes the workspaces, the people and their memberships, and one set of routes serves both: /tickets opens a support desk in the active organisation’s context. Adding a third organisation would mean adding records and an identity, not another application.'),
  scene('iaTree'),
  p('That decision shaped the information architecture. The Overview summarises the workspace, focused modules hold the actual work, and configuration and platform administration appear only for the roles allowed to use them. I grouped the menus by operational job rather than by data table, so the two organisations’ menus read the same way even where their modules differ: 20 destinations for an eNL Administrator and 19 for Qalo.'),
  scene('architecture'),
  h('What sharing gives, and what it costs'),
  p('A shared structure gives one place to fix a defect, one pattern to learn and one test suite to run. It costs freedom: neither organisation can have a fundamentally different layout without changing the shell for both. I accepted that cost because the two organisations’ work is structurally the same. The difference lies in vocabulary and modules, and the architecture lets each workspace own those.'),
  p('Switching workspace is a deliberate act. The switcher at the top of the sidebar lists only the workspaces a person’s memberships allow, and asks before it switches: “Switch workspace? Open forms and unsent replies will be cleared.” It then keeps the person on the same page in the new context.'),
  fig('wide', ['app-switcher'], 'The workspace switcher, open in the Qalo Ya Afrika workspace'),
  p('It is worth being precise about what this is. The shared frontend separates the two organisations in what it shows; it does not isolate their data. Real tenant isolation has to be enforced by a backend, which this build does not have.'),
  p('Entry follows the same logic. The CRM is an internal staff tool, so each organisation has its own sign-in page with its own artwork and the note that accounts are managed by an administrator. Behind both pages sits one flow: email and password, a one-time code (simulated in the demonstration), then the workspace’s Overview.'),
  fig('duo', ['app-enl-signin', 'app-qalo-signin'], 'Sign-in, eNL Mutual Bank · Qalo Ya Afrika'),
 ]),
 chapter('decisions', '06', 'Decisions', 'Priorities and trade-offs', 'warm', [
  p('Most of the design work on this product was deciding where to draw lines: what to share and what to let differ, what to show and what to hold back. These seven decisions shaped it most.'),
  p('Each one is marked by its basis. Most are recorded in the repository or in the code itself. One is my retrospective account of a principle the finished screens follow; I have not presented it as an option that was formally weighed at the time.'),
  scene('decisions'),
 ]),
 chapter('operations', '07', 'Operations', 'Designing for the working day', 'enl', [
  p('An operational tool is judged in the middle of a busy shift. I designed each workflow around the moment someone is in, not around the data model behind it.'),
  h('A conversation, from queue to resolution'),
  p('The inbox puts the queue, the conversation and the customer’s context side by side, because an agent deciding what to do next needs all three at once. The journey below was walked in the running CRM: select a conversation, take it over from the virtual assistant, transfer it, and turn it into a ticket.'),
  scene('journey'),
  p('Transfer is where responsibility changes hands, so I made it explicit. The dialog lists only eligible agents, the confirm button stays disabled until one is chosen, and the result is confirmed in words: “Conversation transferred successfully to Naledi Dube.” Role decides who may transfer: a Supervisor can move any conversation in the workspace, an agent only their own.'),
  h('Four roles, one interface'),
  p('The CRM recognises four levels of responsibility. Rather than design four interfaces, I let one interface reveal itself by role. The navigation, the available actions and the restricted-page states all follow six permission levels defined in one place.'),
  scene('roles'),
  p('An Administrator sees all 20 eNL destinations and is the only role that can open Platform Administration. A Supervisor sees 15 and leads the team without touching workspace configuration. A Support Agent sees 12 and works the queue. A Viewer can read but change nothing. A restricted address does not fail silently: it explains that the role does not permit the page and offers a way back to the person’s own overview.'),
  h('Records, and the context around them'),
  p('A ticket keeps the context of the conversation it came from, and the ticket desk pairs the queue with the selected ticket’s status, priority, assignee, category and department. Banking Products opens each product in a fly-out drawer, so editing happens without losing one’s place in the catalogue.'),
  fig('duo', ['app-enl-tickets', 'app-enl-products'], 'Support tickets · Banking products, eNL Mutual Bank'),
  p('Live Visitors was designed to fail honestly. It shows a loading state while data arrives, “Visitor data unavailable” with a Reconnect action if the load fails, and “not recorded” rather than 0 when a figure is missing, because a false zero in an operational view is worse than an empty one. In the demonstration the visitor activity is simulated. The same principle runs through Reports & Analytics, where each headline figure opens its details and short notes explain figures that could otherwise look contradictory.'),
  fig('duo', ['app-enl-visitors', 'app-enl-reports'], 'Live Visitors · Reports & Analytics, eNL Mutual Bank'),
  p('People and access are managed in two places on purpose: Agents & Departments within a workspace, and Platform Administration across the platform, for Administrators only. Editing an agent sets their role, the workspaces they may open and their account status in one dialog.'),
  fig('trio', ['app-enl-team', 'fig-enl-edit-agent', 'app-platform-roles'], 'Agents & Departments · Edit agent · Platform roles'),
 ]),
 chapter('visual-language', '08', 'Visual language', 'A visual language built to scale', 'grey', [
  p('The visual system had one job above the others: let two brands share every component without either looking borrowed. I separated what a component is (its geometry, spacing, type and states) from whose it is (colour, logo and artwork). A shared button keeps its shape and states; the workspace supplies its colour.'),
  scene('assembly'),
  p('The dashboard shows the principle at work. The same cards, charts and lists assemble into eNL’s support dashboard and Qalo’s support overview, and emphasis follows importance rather than decoration.'),
  h('Glass, used with restraint'),
  scene('glass'),
  p('The CRM uses translucent surfaces for navigation, content and overlays, but I treated glass as structure, not effect. Text sits on near-opaque surfaces, actions use solid colour, and every glass surface has a solid fallback for browsers without backdrop blur. Both workspaces have light and dark themes. The contrast of text on glass has not been formally audited yet; that is the first thing I would address.'),
  h('The system, documented'),
  p('To document the system, I reconstructed it in Figma from the running product after the frontend was built. The measured values became 457 variables in six collections. The component library holds 122 component sets with 603 variants between them, covering states such as hover, selected and disabled for both workspaces. The library records the system as built; it is not the file the product was designed from.'),
  scene('designSystem'),
 ]),
 chapter('engineering', '09', 'Engineering', 'From design to working software', 'white', [
  p('Because I designed and built the product, design decisions became engineering structures directly, and those structures in turn kept the design consistent.'),
  p('**Workspace context.** A React context gives every screen the active workspace, the person and a single can() check. That one structure lets the same component render an eNL or a Qalo workspace view, and show or hide an action by role.'),
  p('**Routing.** Each organisation has its own sign-in route. After that, one shared set of application routes renders the right module for the active workspace, a page that belongs to one organisation redirects people from the other, and every route maps to a permission level.'),
  p('**Feature modules.** Each module lives in its own feature file with its own stylesheet, while domain logic (workspaces, roles, conversations, transfers, tickets, products, reports and storage) sits in a shared library. Typed contracts and adapters mark where a backend would connect.'),
  p('**State and resilience.** Interface state stays in React. Records are kept in the browser through a storage layer, and TanStack Query handles asynchronous loading, so loading, empty, error and reconnect states are designed rather than incidental.'),
  scene('engineering'),
  h('Code to design'),
  p('Because the Figma library was rebuilt from the product, I measured how close it came. Every reconstructed screen was exported and compared pixel by pixel with its capture of the running CRM. The result is close, not identical. The remaining differences come from text smoothing, Inter setting slightly wider in Figma, pictures stitched while scrolling, and live numbers that change.'),
  scene('parity'),
  p('The reconstruction holds 221 screens across desktop, tablet and phone, 109 overlays such as dialogs and fly-outs, and 62 journey steps, all linked into an interactive prototype.'),
 ]),
 chapter('outcomes', '10', 'Outcomes', 'What was delivered, and what is known', 'warm', [
  p('The outcome I can state with confidence is a delivered frontend: both organisations, all four roles and the operational modules described here, built on one shared architecture and handed over with its tests passing.'),
  h('What was verified'),
  p('The browser suite I maintained covers roles and access, the separation of the two workspaces’ routes and records in the interface, conversations, tickets and records, the layout at five widths, light and dark themes, reduced motion and keyboard navigation.'),
  scene('validation'),
  p('The results are kept apart because they answer different questions. The handover run and the re-run for this case study show the interface behaves as specified. The legacy tests cover historical backend code in the repository that I did not build, and the demonstration suite covers only the portfolio copy.'),
  h('What has not been measured'),
  p('The CRM was handed over as a frontend, and I have no evidence of its use in production, so I make no claims about adoption, efficiency or customer satisfaction. The benefits the design is meant to bring are intentions supported by its structure, not measured results.'),
  table(['Delivered and verified', 'Intended, not yet measured'], [
   ['Two workspaces in one application, each with its own sign-in, identity and modules', 'Staff learn one interface instead of two'],
   ['Four roles with role-dependent navigation, actions and restricted pages', 'People meet only the controls their work needs'],
   ['Shared components and patterns, consolidated in the handover refactor', 'Adding a module or a workspace costs less'],
   ['Browser tests passing at handover and on re-run', 'The next engineer can change the product safely'],
  ]),
 ]),
 chapter('experience', '11', 'Experience it', 'Designed. Engineered. Experienced.', 'cinema', [
  scene('experiences'),
 ]),
 chapter('reflection', '12', 'Reflection', 'What this project taught me', 'field', [
  p('The most useful lesson was that consistency in enterprise software is not a visual property. The two workspaces look consistent because they share a shell, a component geometry and a permission model. Wherever one of those was duplicated, they began to drift. Design consistency turned out to be an architectural decision.'),
  p('Supporting two organisational identities sharpened that. The temptation is to express brand through layout; the discipline is to express it through colour, artwork and vocabulary, and to keep the structure shared. That discipline is what let one test suite, one refactor and one set of fixes serve both organisations.'),
  p('It also showed me how closely design decisions and maintainability are tied. Every pattern I consolidated was a design decision and an engineering decision at once: one fewer thing for staff to learn, and one fewer thing for the next engineer to keep in step.'),
  h('What I would do next'),
  p('With more time and access, I would test real tasks with support staff on desktop, tablet and phone. I would audit contrast on glass surfaces and the keyboard paths through dense tables, fix the seven small-screen defects I recorded, and connect the Figma variables to the code’s custom properties so that one source feeds both. Above all, I would work with the backend team so that the permission model the interface displays is the one a server enforces.'),
  scene('closing'),
 ]),
]

# The seven decisions (scene "decisions"). basis "record" = in the repository or code; "retro" = my retrospective account.
decisions = [
 {'area': 'Structure', 'tension': 'A shared application shell, or two independently designed workspaces',
  'context': 'A banking institution and a shared economic growth platform with distinct missions, operational requirements and workspace boundaries.',
  'decision': 'One shell, one set of routes and one permission model, with each organisation described as data: identity, vocabulary, menu and modules.',
  'tradeoff': 'Neither organisation can have a structurally different layout without changing it for both. I accepted that because the work is structurally the same.',
  'basis': 'record', 'source': 'In the code: a workspace registry and one shared set of routes.'},
 {'area': 'Components', 'tension': 'Common components, or workspace-specific variations',
  'context': 'Two brands needed to feel like their own while sharing every screen.',
  'decision': 'Shared geometry, spacing, type and states, with colour, logo and artwork supplied by the workspace. Form controls were standardised across modules.',
  'tradeoff': 'Less room for brand expression inside components; the brand lives in colour, artwork and vocabulary instead.',
  'basis': 'record', 'source': 'In the repository: standard form controls introduced across modules.'},
 {'area': 'Navigation', 'tension': 'Consistent navigation, or role-specific navigation',
  'context': 'Four roles with very different responsibilities use the same screens.',
  'decision': 'One navigation structure grouped by operational job and filtered by six permission levels, so each role sees a menu sized to its work. Restricted pages explain themselves and offer a way back.',
  'tradeoff': 'People see only what they can use, which is clearer day to day but hides the rest of the product when a role changes.',
  'basis': 'record', 'source': 'In the code: one route-to-permission map and a single can() check.'},
 {'area': 'Visual language', 'tension': 'Visual expression, or operational readability',
  'context': 'The product uses translucent glass surfaces, and staff read dense text on them all day.',
  'decision': 'Glass for structure only: text on near-opaque surfaces, solid action colours, and a solid fallback wherever backdrop blur is unavailable.',
  'tradeoff': 'Less of the glass effect than a showcase design would use, in return for text that stays readable through a working day.',
  'basis': 'record', 'source': 'In the code: glass surfaces with solid fallbacks, in light and dark themes.'},
 {'area': 'Information density', 'tension': 'Showing everything, or managing cognitive load',
  'context': 'Supervisors need an overview, agents need depth on one conversation, administrators need configuration.',
  'decision': 'An Overview that summarises and links into focused modules; queue, conversation and customer side by side in the inbox; editing in fly-outs; configuration shown only to the roles allowed to change it; “not recorded” instead of a false zero.',
  'tradeoff': 'The three-column inbox needs width, so smaller screens show it in sequence rather than at once.',
  'basis': 'retro', 'source': 'My account of the principle the finished screens follow.'},
 {'area': 'Reuse', 'tension': 'Reusable patterns, or bespoke interfaces',
  'context': 'Each new module invited its own one-off pages and headers.',
  'decision': 'Consolidate wherever a pattern recurred: the standalone saved-reply pages were removed, the dashboard headers unified across workspaces, and shared structures standardised before handover.',
  'tradeoff': 'Time spent consolidating rather than adding features, in return for one pattern to test and maintain.',
  'basis': 'record', 'source': 'In the repository: the header unification and the handover refactor (57 files, about 2,250 lines removed).'},
 {'area': 'Responsive', 'tension': 'Responsive adaptation, or desktop-first complexity',
  'context': 'Support desks work on large screens; supervisors may check in from a tablet or a phone.',
  'decision': 'Desktop first, with deliberate adaptations: the sidebar becomes a menu drawer, master-detail pages become list then detail, and the inbox becomes queue, then conversation, then customer.',
  'tradeoff': 'Small screens get a sequential version of the work, not the full desk. Seven small-screen defects are recorded and not yet fixed.',
  'basis': 'record', 'source': 'In the code and tests: the shell verified at 390, 768, 900, 1440 and 1920 px.'},
]

alts = {
 'shell-compare': 'The shared shell in the eNL and Qalo workspaces, in light and dark themes',
 'app-switcher': 'The workspace switcher open, listing Qalo Ya Afrika and eNL Mutual Bank',
 'app-enl-signin': 'The eNL Mutual Bank sign-in page', 'app-qalo-signin': 'The Qalo Ya Afrika sign-in page',
 'app-enl-tickets': 'The eNL support ticket desk with a selected ticket', 'app-enl-products': 'The eNL Banking Products catalogue',
 'app-enl-visitors': 'Live Visitors with visitor, chat and page-view figures', 'app-enl-reports': 'Reports & Analytics with ticket trends',
 'app-enl-team': 'Agents & Departments with an agent profile', 'fig-enl-edit-agent': 'The Edit agent dialog with role, workspace access and status',
 'app-platform-roles': 'Platform Administration, roles and permissions',
}

def size(path):
    # Width and height from a WebP header (VP8, VP8L or VP8X), so no image library is needed.
    d = open(path, 'rb').read(30); kind = d[12:16]
    if kind == b'VP8X': return 1 + int.from_bytes(d[24:27], 'little'), 1 + int.from_bytes(d[27:30], 'little')
    if kind == b'VP8L': b = int.from_bytes(d[21:25], 'little'); return (b & 0x3FFF) + 1, ((b >> 14) & 0x3FFF) + 1
    w, h = struct.unpack('<HH', d[26:30]); return w & 0x3FFF, h & 0x3FFF
def kind(w, h): return 'mobile' if w < 500 else 'tablet' if w < 900 else 'desktop'

used = sorted({x['id'] for c in chapters for b in c['blocks'] if b['k'] == 'fig' for x in b['items']})
pictures = {}
for pid in used:
    w, hgt = size(FOLDER + pid + '.webp')
    pictures[pid] = {'w': w, 'h': hgt, 'small': os.path.exists(FOLDER + pid + '-720.webp'), 'alt': alts[pid], 'kind': kind(w, hgt)}
json.dump({'chapters': chapters, 'decisions': decisions, 'alts': alts, 'pictures': pictures}, open(OUT, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
words = sum(len((b.get('text') or ' '.join(b.get('items', []) if isinstance(b.get('items', [None])[0], str) else [])).split()) for c in chapters for b in c['blocks'])
print(len(chapters), 'chapters;', words, 'words in text blocks; figures:', used)
print('scenes:', [b['name'] for c in chapters for b in c['blocks'] if b['k'] == 'scene'])
