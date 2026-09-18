export const makeBoardFromTemplate = (template, name, users) => {
  const ts = Date.now();
  const cardTitlesForList = (listIndex) => {
    if (!template.cards) return [];
    const entry = template.cards[listIndex];
    if (Array.isArray(entry)) return entry;
    if (typeof entry === 'string') return [entry];
    return [];
  };
  return {
    id: `b-${ts}`,
    workspace_id: 'w1',
    name: name || template.name,
    color: template.color,
    lists: template.lists.map((listName, listIndex) => ({
      id: `l-${ts}-${listIndex}`,
      board_id: `b-${ts}`,
      name: listName,
      position: listIndex,
      cards: cardTitlesForList(listIndex).map((title, cardIndex) => ({
        id: `c-${ts}-${listIndex}-${cardIndex}`, list_id: `l-${ts}-${listIndex}`, title, description: '', position: cardIndex, due_date: '', assignees: [(listIndex + cardIndex) % 2 ? users[1] : users[0]], labels: listIndex === 1 && cardIndex === 0 ? ['Priority'] : [], checklist: [], comments: [], time_logged_minutes: 0,
      })),
    })),
  };
};

export const makeAiBoard = (prompt, users) => {
  const topic = prompt.trim() || 'New Project';
  const lists = ['Ideas & Scope', 'Planning', 'In Progress', 'Ready to Ship'];
  return { id: `b-${Date.now()}`, workspace_id: 'w1', name: topic, color: '#F5CB5C', lists: lists.map((name, index) => ({ id: `l-${Date.now()}-${index}`, board_id: `b-${Date.now()}`, name, position: index, cards: [{ id: `c-${Date.now()}-${index}`, list_id: `l-${Date.now()}-${index}`, title: index === 0 ? `Define ${topic} goals` : index === 1 ? `Create ${topic} plan` : index === 2 ? `Build first ${topic} version` : `Review ${topic} launch`, description: '', position: 0, due_date: '', assignees: [users[index % users.length]], labels: index === 2 ? ['Priority'] : [], checklist: [], comments: [], time_logged_minutes: 0 }] })) };
};

const mockIdeas = [
  { name: 'Mobile App Launch', color: '#8FA898', lists: ['Backlog', 'Sprint Planning', 'In Progress', 'Code Review', 'Done'], cards: [
    ['Define MVP feature set', 'Research competitor apps', 'Set up CI/CD pipeline'],
    ['Sprint 1 planning meeting', 'Write user stories', 'Estimate story points'],
    ['Build authentication flow', 'Design onboarding screens', 'Integrate push notifications'],
    ['Review API integration', 'Code review: auth module', 'Review database schema'],
    ['Set up project repository', 'Create design system', 'Configure analytics'],
  ]},
  { name: 'E-commerce Redesign', color: '#F5CB5C', lists: ['Discovery', 'Design', 'Development', 'QA', 'Launched'], cards: [
    ['User interviews', 'Audit current site', 'Competitive analysis'],
    ['Wireframe new homepage', 'Design product page', 'Create checkout mockups'],
    ['Build product grid component', 'Implement cart logic', 'Set up payment gateway'],
    ['Test checkout flow', 'Cross-browser testing', 'Performance audit'],
    ['Deploy to production', 'Monitor for 48 hours'],
  ]},
  { name: 'Marketing Campaign Q4', color: '#D7A59A', lists: ['Ideas', 'Brief', 'Creative', 'In Production', 'Published'], cards: [
    ['Brainstorm campaign themes', 'Analyze target audience', 'Set campaign goals'],
    ['Write creative brief', 'Define success metrics', 'Allocate budget'],
    ['Design social media assets', 'Write blog content', 'Create email templates'],
    ['Shoot promo video', 'Schedule social posts', 'Set up email sequences'],
    ['Launch teaser campaign'],
  ]},
  { name: 'Team Onboarding Program', color: '#9AA8C0', lists: ['To Prepare', 'In Progress', 'Ready', 'Completed'], cards: [
    ['Create onboarding handbook', 'Set up IT accounts', 'Prepare welcome kit'],
    ['Schedule training sessions', 'Assign mentors', 'Prepare first-week agenda'],
    ['Review onboarding slides', 'Finalize policy documents'],
    ['Day 1 orientation completed', 'Workstation setup done'],
  ]},
  { name: 'SaaS Product Roadmap', color: '#8FA898', lists: ['Research', 'Planned', 'In Development', 'Beta', 'Shipped'], cards: [
    ['Customer feedback analysis', 'Market trend research', 'User survey results'],
    ['Q1 feature planning', 'API v2 design doc', 'Pricing model revision'],
    ['Build reporting dashboard', 'Implement SSO', 'Refactor billing system'],
    ['Beta testing with 10 users', 'Gather beta feedback'],
    ['Dark mode released', 'Bulk export feature shipped'],
  ]},
];

const pickRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

const addDays = (days) => {
  const d = new Date('2026-09-09');
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

const checklistTemplates = [
  [{ text: 'Review requirements', done: true }, { text: 'Get team feedback', done: false }, { text: 'Finalize approach', done: false }],
  [{ text: 'Draft initial version', done: true }, { text: 'Peer review', done: false }],
  [{ text: 'Research best practices', done: false }, { text: 'Document findings', done: false }, { text: 'Share with stakeholders', done: false }],
  [{ text: 'Set up environment', done: true }, { text: 'Write tests', done: false }, { text: 'Deploy changes', done: false }],
  [],
];

const commentTemplates = [
  [{ author: 'u2', text: 'I can help with this one.', createdAt: '3h ago' }, { author: 'u1', text: 'Great, let us sync tomorrow.', createdAt: '2h ago' }],
  [{ author: 'u3', text: 'Do we have a deadline for this?', createdAt: '1d ago' }],
  [],
  [{ author: 'u4', text: 'Looks good to me!', createdAt: '5h ago' }, { author: 'u1', text: 'Thanks for the review.', createdAt: '3h ago' }, { author: 'u2', text: 'I will pick this up next.', createdAt: '1h ago' }],
];

export const makeMockBoard = (users) => {
  const idea = pickRandom(mockIdeas);
  const ts = Date.now();
  const lists = idea.lists.map((listName, listIndex) => {
    const cardsForList = (idea.cards[listIndex] || []).map((title, cardIndex) => ({
      id: `c-${ts}-${listIndex}-${cardIndex}`,
      list_id: `l-${ts}-${listIndex}`,
      title,
      description: cardIndex === 0 && listIndex === 0 ? `Key objective for the ${idea.name} initiative.` : '',
      position: cardIndex,
      due_date: pickRandom([addDays(2), addDays(5), addDays(10), addDays(14), '']),
      assignees: [users[(listIndex + cardIndex) % users.length]],
      labels: cardIndex === 0 && listIndex === 2 ? ['Priority'] : pickRandom([['Design'], ['Research'], [], [], []]),
      checklist: pickRandom(checklistTemplates),
      comments: pickRandom(commentTemplates).map((c) => ({ id: `cm-${ts}-${listIndex}-${cardIndex}`, author: users.find((u) => u.id === c.author) || users[0], text: c.text, createdAt: c.createdAt })),
      time_logged_minutes: pickRandom([0, 0, 45, 120, 240]),
    }));
    return { id: `l-${ts}-${listIndex}`, board_id: `b-${ts}`, name: listName, position: listIndex, cards: cardsForList };
  });
  return { id: `b-${ts}`, workspace_id: 'w1', name: idea.name, color: idea.color, lists };
};
