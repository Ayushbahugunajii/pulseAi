import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, Plus, Search } from "lucide-react";
import { usePulseStore } from "@/store/usePulseStore";
import { users, templates } from "@/lib/mockData";
import {
  makeAiBoard,
  makeBoardFromTemplate,
  makeMockBoard,
} from "@/lib/boardTemplates";
import AppLayout from "@/components/layout/AppLayout";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import Stat from "@/components/home/Stat";
import BoardTile from "@/components/home/BoardTile";
import TemplateTile from "@/components/home/TemplateTile";
import useAutoTour from "@/hooks/useAutoTour";

export default function Home() {
  const { boards, user, addBoard, fetchBoards } = usePulseStore();
  const [search, setSearch] = useState("");
  const [aiOpen, setAiOpen] = useState(false);
  const [template, setTemplate] = useState(null);
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");
  const navigate = useNavigate();
  const [confirmBoard, setConfirmBoard] = useState(null);
  const deleteBoard = usePulseStore((s) => s.deleteBoard);
  useAutoTour("home");

  async function handleDelete() {
  const target = confirmBoard;
  setConfirmBoard(null);
  try {
    await deleteBoard(target.id);
  } catch {
    alert("Could not delete board. Try again.");
  }
  }

  useEffect(() => {
    fetchBoards();
  }, []);
  const filtered = boards
    .filter((b) => {
      if (!search) return true;
      const q = search.toLowerCase();
      if (b.name.toLowerCase().includes(q)) return true;
      return b.lists.some(
        (l) =>
          l.name.toLowerCase().includes(q) ||
          l.cards.some((c) => c.title.toLowerCase().includes(q)),
      );
    })
    .sort((a, b) => {
      if (!search) return 0;
      const q = search.toLowerCase();
      const aStarts = a.name.toLowerCase().startsWith(q);
      const bStarts = b.name.toLowerCase().startsWith(q);
      if (aStarts && !bStarts) return -1;
      if (!aStarts && bStarts) return 1;
      const aIdx = a.name.toLowerCase().indexOf(q);
      const bIdx = b.name.toLowerCase().indexOf(q);
      return aIdx - bIdx;
    });

  const generate = () => {
    setLoading(true);
    const statuses = [
      "Analyzing project scope...",
      "Creating task lists...",
      "Adding sample tasks...",
    ];
    statuses.forEach((s, i) => setTimeout(() => setStatus(s), i * 800));
    setTimeout(async () => {
      const localBoard = makeAiBoard(prompt, users);
      const created = await addBoard(localBoard);
      setLoading(false);
      setAiOpen(false);
      setPrompt("");
      if (created) navigate(`/board/${created.id}`);
    }, 2500);
  };

  const generateMock = () => {
    setLoading(true);
    const statuses = [
      "Picking a project idea...",
      "Building task lists...",
      "Filling in sample cards...",
    ];
    statuses.forEach((s, i) => setTimeout(() => setStatus(s), i * 700));
    setTimeout(async () => {
      const localBoard = makeMockBoard(users);
      const created = await addBoard(localBoard);
      setLoading(false);
      setAiOpen(false);
      if (created) navigate(`/board/${created.id}`);
    }, 2200);
  };

  const createTemplate = async () => {
    const localBoard = makeBoardFromTemplate(
      template,
      prompt || template.name,
      users,
    );
    const created = await addBoard(localBoard);
    setTemplate(null);
    setPrompt("");
    if (created) navigate(`/board/${created.id}`);
  };

  return (
    <AppLayout>
      <main className="h-full p-5 md:p-8 max-w-[1500px] w-full mx-auto overflow-y-auto">
        {" "}
        <div className="flex flex-wrap justify-between items-end gap-4 mb-7">
          <div>
            <div className="text-sm text-textSecondary mb-2">
              {new Date().toLocaleDateString("en-IN", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </div>
            <h1 className="text-3xl font-bold tracking-tight">
              Good morning, {user?.name?.split(" ")[0] || "Alex"}
            </h1>
            <p className="text-textSecondary mt-1">
              Here's what's moving across your workspace.
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => setAiOpen(true)}
              variant="outline"
              data-tour="ai-generate"
            >
              <Sparkles size={16} />
              Generate with AI
            </Button>
            <Button
              data-tour="new-board"
              onClick={() => {
                setPrompt("");
                setTemplate({
                  name: "New Board",
                  lists: ["To Do", "In Progress", "Done"],
                  color: "#F5CB5C",
                });
              }}
            >
              <Plus size={17} />
              New board
            </Button>
          </div>
        </div>
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <Stat
            label="Active boards"
            value={boards.length}
            detail="Across your workspace"
          />
          <Stat
            label="Open cards"
            value={boards.reduce(
              (a, b) =>
                a +
                (b.lists.length
                  ? b.lists.reduce((x, l) => x + l.cards.length, 0)
                  : Number(b.card_count) || 0),
              0,
            )}
            detail="Keep the momentum going"
          />
          <Stat
            label="Due this week"
            value="4"
            detail="2 need your attention"
            danger
          />
        </section>
        <div
          className="flex items-center justify-between mb-4"
          data-tour="boards"
        >
          <h2 className="font-bold text-lg">Your boards</h2>
          <div className="relative w-64">
            <Search
              size={16}
              className="absolute left-3 top-2.5 text-textSecondary"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter boards"
              className="w-full h-9 pl-9 pr-3 bg-panel border border-border rounded-lg text-sm outline-none focus:ring-2 focus:ring-accent"
            />
          </div>
        </div>
        {search && !filtered.length && (
          <div className="bg-panel rounded-xl border border-border p-5 mb-5 flex items-center justify-between">
            <div>
              <b>No board found for '{search}'</b>
              <p className="text-sm text-textSecondary mt-1">
                Create a workspace shaped around your idea.
              </p>
            </div>
            <Button
              onClick={() => {
                setPrompt(search);
                setAiOpen(true);
              }}
            >
              <Sparkles size={15} />
              Generate board
            </Button>
          </div>
        )}
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4 mb-9">
          {filtered.map((board) => (
            <BoardTile
              key={board.id}
              board={board}
              onDelete={setConfirmBoard}
            />
          ))}
        </div>
        <div
          className="flex items-center justify-between mb-4"
          data-tour="templates"
        >
          <div>
            <h2 className="font-bold text-lg">Start from a template</h2>
            <p className="text-sm text-textSecondary">
              A focused starting point for common workflows.
            </p>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {templates.map((t) => (
            <TemplateTile
              key={t.id}
              template={t}
              onClick={() => {
                setTemplate(t);
                setPrompt(t.name);
              }}
            />
          ))}
        </div>
      </main>
      {aiOpen && (
        <Modal
          title="Generate a board with AI"
          onClose={() => !loading && setAiOpen(false)}
        >
          <div className="p-5">
            <p className="text-sm text-textSecondary mb-4">
              Describe what you're working on and Pulse will shape a useful
              starting board. Don't have a project in mind? Let Pulse surprise
              you.
            </p>
            <textarea
              autoFocus
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={loading}
              placeholder="e.g. Launch a new mobile app"
              className="w-full h-24 resize-none p-3 rounded-lg border border-border bg-panelAlt text-sm outline-none focus:ring-2 focus:ring-accent"
            />
            {loading && (
              <div className="mt-4 p-3 bg-accent/15 rounded-lg flex items-center gap-3 text-sm">
                <span className="w-4 h-4 border-2 border-textPrimary border-t-transparent rounded-full animate-spin" />
                {status}
              </div>
            )}
            <div
              div
              className="flex items-center gap-2 mt-4 p-3 bg-panelAlt rounded-lg border border-dashed border-textSecondary/40"
            >
              <span className="text-sm text-textSecondary flex-1">
                No idea what to build? Generate a random sample board.
              </span>
              <Button
                variant="outline"
                onClick={generateMock}
                disabled={loading}
              >
                <Sparkles size={15} />
                Surprise me
              </Button>
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <Button
                variant="outline"
                onClick={() => setAiOpen(false)}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button onClick={generate} disabled={loading || !prompt.trim()}>
                <Sparkles size={15} />
                {loading ? "Generating..." : "Generate board"}
              </Button>
            </div>
          </div>
        </Modal>
      )}
      {template && (
        <Modal title="Start from a template" onClose={() => setTemplate(null)}>
          <div className="p-5">
            <p className="text-sm text-textSecondary mb-3">
              Give your new board a name.
            </p>
            <Field
              label="Board name"
              value={prompt}
              onChange={setPrompt}
              placeholder={template.name}
            />
            <div className="mt-4">
              <span className="text-xs font-semibold text-textSecondary">
                Lists included
              </span>
              <div className="flex flex-wrap gap-2 mt-2">
                {(template.lists || []).map((l) => (
                  <span
                    key={l}
                    className="text-xs bg-nested px-2 py-1 rounded-full"
                  >
                    {l}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={() => setTemplate(null)}>
                Cancel
              </Button>
              <Button onClick={createTemplate}>Create board</Button>
            </div>
          </div>
        </Modal>
      )}
      {confirmBoard && (
        <Modal title="Delete board?" onClose={() => setConfirmBoard(null)}>
          <div className="p-5">
            <p className="text-sm text-textSecondary">
              "{confirmBoard.name}" and all its lists and cards will be
              permanently deleted.
            </p>
            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={() => setConfirmBoard(null)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={handleDelete}>
                Delete
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </AppLayout>
  );
}
