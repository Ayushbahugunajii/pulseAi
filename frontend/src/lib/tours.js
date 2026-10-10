import {
  Rocket,
  Plus,
  Sparkles,
  LayoutTemplate,
  FolderKanban,
  LayoutDashboard,
  Bell,
  User,
  MousePointerClick,
  BarChart3,
  Zap,
} from "lucide-react";

// target: CSS selector of the element to highlight (null = centered card)
// placement: preferred side of the target for the tooltip (it auto-flips if there's no room)
export const TOURS = {
  home: {
    path: (p) => p === "/",
    steps: [
      {
        target: null,
        icon: Rocket,
        title: "Welcome to Pulse",
        body: "Here's a one-minute tour of the places you'll use every day. Skip anytime, and replay it later from your profile menu.",
      },
      {
        target: '[data-tour="new-board"]',
        placement: "bottom",
        icon: Plus,
        title: "Create a board",
        body: "A board is one project. Start blank and add your own lists and cards.",
      },
      {
        target: '[data-tour="ai-generate"]',
        placement: "bottom",
        icon: Sparkles,
        title: "Let AI set it up",
        body: "Describe your project in a sentence and Pulse builds the lists and starter tasks for you.",
      },
      {
        target: '[data-tour="templates"]',
        placement: "top",
        icon: LayoutTemplate,
        title: "Start from a template",
        body: "Not sure where to begin? Pick a ready-made workflow for software, marketing, events or study.",
      },
      {
        target: '[data-tour="boards"]',
        placement: "bottom",
        icon: FolderKanban,
        title: "Your boards",
        body: "Every board you own, or have been invited to, shows up here. Click one to open it.",
      },
      {
        target: '[data-tour="sidebar"]',
        placement: "right",
        icon: LayoutDashboard,
        title: "Your navigation",
        body: "Jump between your overview, members and settings. Inside a board it also shows Workload, Timeline, Dependencies and Burndown.",
      },
      {
        target: '[data-tour="notifications"]',
        placement: "bottom",
        icon: Bell,
        title: "Notifications",
        body: "Team invites land here. Accept or decline right from the dropdown.",
      },
      {
        target: '[data-tour="user-menu"]',
        placement: "bottom",
        icon: User,
        title: "Profile and settings",
        body: "Update your photo and details, log out, or replay this tour any time.",
      },
      {
        target: null,
        icon: Rocket,
        title: "You're all set",
        body: "Open any board to meet lists and cards. We'll show you around once you're inside.",
      },
    ],
  },

  board: {
    path: (p) => p.startsWith("/board/"),
    steps: [
      // Keep step 0 target-less: it guarantees there is always a step that can be shown.
      {
        target: null,
        icon: FolderKanban,
        title: "Welcome to your board",
        body: "A quick look at how a board works.",
      },
      {
        target: '[data-tour="list"]',
        placement: "right",
        icon: FolderKanban,
        title: "Lists are your workflow",
        body: "Each column is a stage, like To Do, In Progress and Done. Cards move left to right as work progresses.",
      },
      {
        target: '[data-tour="add-card"]',
        placement: "right",
        icon: Plus,
        title: "Add cards",
        body: "Create a task in any list. Press Enter to save it.",
      },
      {
        target: '[data-tour="card"]',
        placement: "right",
        icon: MousePointerClick,
        title: "Work with cards",
        body: "Drag a card to move it. Hover to reveal the checkbox and mark it done. Click it to open comments, checklist, labels and more.",
      },
      {
        target: '[data-tour="add-list"]',
        placement: "left",
        icon: Plus,
        title: "Add another list",
        body: "Need another stage? Create a new list here.",
      },
      {
        target: '[data-tour="command-bar"]',
        placement: "bottom",
        icon: Sparkles,
        title: "Ask Pulse",
        body: "Type a command here and Pulse previews the change before applying it.",
      },
      {
        target: '[data-tour="board-views"]',
        placement: "right",
        icon: BarChart3,
        title: "See the big picture",
        body: "Switch to Workload, Timeline, Dependencies or Burndown to see how the team is doing.",
      },
      {
        target: '[data-tour="automation"]',
        placement: "bottom",
        icon: Zap,
        title: "Automation",
        body: "Set rules so routine work takes care of itself.",
      },
      {
        target: null,
        icon: Rocket,
        title: "Happy building",
        body: "That's the tour. Invite teammates from Settings → Members to collaborate.",
      },
    ],
  },
};
