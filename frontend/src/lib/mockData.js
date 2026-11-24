export const users = [
  { id: 'u1', name: 'Alex Morgan', email: 'alex@pulse.work', avatar_url: 'https://i.pravatar.cc/80?img=12' },
  { id: 'u2', name: 'Jordan Lee', email: 'jordan@pulse.work', avatar_url: 'https://i.pravatar.cc/80?img=32' },
  { id: 'u3', name: 'Sam Rivera', email: 'sam@pulse.work', avatar_url: 'https://i.pravatar.cc/80?img=47' },
  { id: 'u4', name: 'Taylor Kim', email: 'taylor@pulse.work', avatar_url: 'https://i.pravatar.cc/80?img=49' },
];

export const templates = [
  { id: 'software', name: 'Software Development', icon: 'Code2', description: 'Plan, build, and ship better software.', color: '#8FA898', lists: ['Backlog', 'In Progress', 'Code Review', 'Done'], cards: [
    ['Set up project workspace', 'Define product requirements', 'Research tech stack', 'Create API spec', 'Write user stories'],
    ['Build authentication module', 'Implement database schema', 'Create REST endpoints', 'Set up CI/CD pipeline'],
    ['Review auth module', 'Code review: API layer', 'Review database migrations', 'Security audit'],
    ['Set up project repository', 'Deploy staging environment', 'Write integration tests', 'Launch to production'],
  ] },
  { id: 'marketing', name: 'Marketing Campaign', icon: 'Megaphone', description: 'Turn bold ideas into campaigns that move.', color: '#F5CB5C', lists: ['Ideas', 'Planning', 'In Production', 'Published'], cards: [
    ['Audience research', 'Competitor analysis', 'Brainstorm campaign themes', 'Set campaign goals'],
    ['Campaign brief', 'Define success metrics', 'Allocate budget', 'Create content calendar'],
    ['Creative concepts', 'Design social media assets', 'Write blog content', 'Produce promo video', 'Set up email sequences'],
    ['Measure results', 'Publish launch announcement', 'Schedule social posts', 'Send newsletter blast'],
  ] },
  { id: 'event', name: 'Event Planning', icon: 'CalendarDays', description: 'Make every detail of your event count.', color: '#D7A59A', lists: ['To Plan', 'In Progress', 'Waiting On', 'Complete'], cards: [
    ['Choose a date and venue', 'Confirm guest list', 'Set event budget', 'Define event theme'],
    ['Book vendors', 'Order catering', 'Arrange AV equipment', 'Design invitations'],
    ['Send invitations', 'Confirm RSVPs', 'Finalize seating chart'],
    ['Set up registration desk', 'Conduct event walkthrough', 'Day-of coordination', 'Post-event follow-up'],
  ] },
  { id: 'personal', name: 'Personal / Study', icon: 'BookOpen', description: 'Make space for meaningful progress.', color: '#9AA8C0', lists: ['To Do', 'Learning', 'Practice', 'Complete'], cards: [
    ['Set weekly goals', 'Gather resources', 'Create study schedule', 'Find a study buddy'],
    ['Read chapter 1-3', 'Watch tutorial videos', 'Take notes on key concepts', 'Join discussion group'],
    ['Solve practice problems', 'Build a sample project', 'Review flashcards', 'Take a mock exam'],
    ['Reflect and review', 'Celebrate milestones', 'Plan next week', 'Archive completed materials'],
  ] },
  { id: 'sales', name: 'Sales Pipeline', icon: 'BarChart3', description: 'Track leads, deals, and close customer conversations.', color: '#E9A6A6', lists: ['Lead In', 'Contact Made', 'Proposal Sent', 'Won'], cards: [
    ['Inbound lead: Acme Corp', 'Outbound prospecting', 'Qualify enterprise lead'],
    ['Discovery call with FinTech Inc', 'Demo follow-up'],
    ['Send pricing proposal', 'Contract review'],
    ['Onboard client', 'Handoff to customer success'],
  ] },
  { id: 'design-sprint', name: 'Design Sprint', icon: 'FolderKanban', description: 'From problem definition to prototype in five days.', color: '#C7B8E8', lists: ['Understand', 'Diverge', 'Decide', 'Prototype', 'Validate'], cards: [
    ['Map user journey', 'Expert interviews', 'Lightning talks'],
    ['Crazy 8s sketching', 'Solution sketches'],
    ['Speed critique', 'Storyboard selection'],
    ['Build clickable prototype', 'Prepare test script'],
    ['User test 1', 'User test 2', 'Synthesis'],
  ] },
  { id: 'support', name: 'Customer Support Hub', icon: 'Users', description: 'Manage customer requests, bugs, and feature tickets.', color: '#9DB4E0', lists: ['New Tickets', 'Investigating', 'In Progress', 'Resolved'], cards: [
    ['Login issue reported', 'Billing invoice query'],
    ['Reproduce mobile sync bug', 'Check API latency'],
    ['Patching release 1.4', 'Testing bugfix'],
    ['Notify customer', 'Document in FAQ'],
  ] },
  { id: 'roadmap', name: 'Product Roadmap', icon: 'CalendarDays', description: 'Coordinate quarterly strategic milestones and initiatives.', color: '#F5CB5C', lists: ['Q1 Priority', 'Q2 Planning', 'Q3 Candidate', 'Completed'], cards: [
    ['Mobile notifications revamp', 'Team permissions RBAC'],
    ['Zapier integration', 'Export report dashboards'],
    ['Multi-currency checkout', 'Audit logs'],
    ['Initial Pulse 2.0 release'],
  ] },
];

export const starterBoards = [
  { id: 'b1', workspace_id: 'w1', name: 'Product Launch', color: '#8FA898', lists: [
    { id: 'l1', board_id: 'b1', name: 'Backlog', position: 0, cards: [
      { id: 'c1', list_id: 'l1', title: 'Research customer needs', description: 'Understand what our users need most.', position: 0, due_date: '2026-09-14', assignees: [users[1]], labels: ['Research'], checklist: [{ id: 'ck1', text: 'Interview five customers', done: true }, { id: 'ck2', text: 'Share findings', done: false }], comments: [{ id: 'cm1', author: users[2], text: 'I can help with the interviews.', createdAt: '2h ago' }], time_logged_minutes: 75 },
      { id: 'c2', list_id: 'l1', title: 'Write launch announcement', description: '', position: 1, due_date: '2026-09-20', assignees: [users[0]], labels: ['Content'], checklist: [], comments: [], time_logged_minutes: 0 },
    ]},
    { id: 'l2', board_id: 'b1', name: 'In Progress', position: 1, cards: [
      { id: 'c3', list_id: 'l2', title: 'Finalize onboarding flow', description: 'Simplify the first-time user experience.', position: 0, due_date: '2026-09-09', assignees: [users[0], users[3]], labels: ['Design', 'Priority'], checklist: [{ id: 'ck3', text: 'Map current flow', done: true }, { id: 'ck4', text: 'Test new screens', done: false }, { id: 'ck5', text: 'Ship changes', done: false }], comments: [{ id: 'cm2', author: users[1], text: 'The new direction feels much clearer.', createdAt: '1d ago' }, { id: 'cm3', author: users[0], text: 'Thanks! Testing tomorrow.', createdAt: '20h ago' }], time_logged_minutes: 235 },
    ]},
    { id: 'l3', board_id: 'b1', name: 'Done', position: 2, cards: [
      { id: 'c4', list_id: 'l3', title: 'Define launch metrics', description: '', position: 0, due_date: '2026-09-04', assignees: [users[2]], labels: ['Strategy'], checklist: [{ id: 'ck6', text: 'Pick north star metric', done: true }], comments: [], time_logged_minutes: 120 },
    ]},
  ]},
  { id: 'b2', workspace_id: 'w1', name: 'Marketing Sprint Q4', color: '#F5CB5C', lists: [
    { id: 'l4', board_id: 'b2', name: 'Ideas', position: 0, cards: [
      { id: 'c5', list_id: 'l4', title: 'Audience research', description: 'Identify our core demographics.', position: 0, due_date: '2026-09-15', assignees: [users[2]], labels: ['Research'], checklist: [], comments: [], time_logged_minutes: 0 },
      { id: 'c6', list_id: 'l4', title: 'Competitor analysis', description: '', position: 1, due_date: '', assignees: [users[1]], labels: [], checklist: [], comments: [], time_logged_minutes: 0 },
    ]},
    { id: 'l5', board_id: 'b2', name: 'Planning', position: 1, cards: [
      { id: 'c7', list_id: 'l5', title: 'Campaign brief', description: 'Outline goals, audience, and budget.', position: 0, due_date: '2026-09-18', assignees: [users[0]], labels: ['Content', 'Priority'], checklist: [{ id: 'ck7', text: 'Draft brief', done: true }, { id: 'ck8', text: 'Get approval', done: false }], comments: [], time_logged_minutes: 90 },
    ]},
    { id: 'l6', board_id: 'b2', name: 'In Production', position: 2, cards: [
      { id: 'c8', list_id: 'l6', title: 'Design social media assets', description: '', position: 0, due_date: '2026-09-22', assignees: [users[3]], labels: ['Design'], checklist: [], comments: [{ id: 'cm4', author: users[0], text: 'Can we get these by Friday?', createdAt: '3h ago' }], time_logged_minutes: 0 },
    ]},
    { id: 'l7', board_id: 'b2', name: 'Published', position: 3, cards: [] },
  ]},
  { id: 'b3', workspace_id: 'w1', name: 'Team Onboarding', color: '#D7A59A', lists: [
    { id: 'l8', board_id: 'b3', name: 'To Prepare', position: 0, cards: [
      { id: 'c9', list_id: 'l8', title: 'Create onboarding handbook', description: '', position: 0, due_date: '2026-09-12', assignees: [users[0]], labels: ['Content'], checklist: [], comments: [], time_logged_minutes: 0 },
      { id: 'c10', list_id: 'l8', title: 'Set up IT accounts', description: '', position: 1, due_date: '', assignees: [users[2]], labels: [], checklist: [], comments: [], time_logged_minutes: 0 },
    ]},
    { id: 'l9', board_id: 'b3', name: 'In Progress', position: 1, cards: [
      { id: 'c11', list_id: 'l9', title: 'Schedule training sessions', description: 'Book rooms and send calendar invites.', position: 0, due_date: '2026-09-16', assignees: [users[1], users[3]], labels: ['Priority'], checklist: [{ id: 'ck9', text: 'Pick dates', done: true }, { id: 'ck10', text: 'Send invites', done: false }], comments: [{ id: 'cm5', author: users[3], text: 'I will handle the invites.', createdAt: '1h ago' }], time_logged_minutes: 45 },
    ]},
    { id: 'l10', board_id: 'b3', name: 'Completed', position: 2, cards: [
      { id: 'c12', list_id: 'l10', title: 'Prepare welcome kit', description: '', position: 0, due_date: '2026-09-08', assignees: [users[2]], labels: [], checklist: [], comments: [], time_logged_minutes: 30 },
    ]},
  ]},
];

export const notifications = [
  { id: 'n1', title: 'Jordan mentioned you', body: 'in Finalize onboarding flow', time: '12 min ago', unread: true },
  { id: 'n2', title: 'Due date approaching', body: 'Research customer needs is due tomorrow', time: '2h ago', unread: true },
  { id: 'n3', title: 'Board generated', body: 'Your Product Launch board is ready', time: 'Yesterday', unread: false },
];
