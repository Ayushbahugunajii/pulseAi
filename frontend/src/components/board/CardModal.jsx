import { useState, useEffect } from 'react';
import { Sparkles, ListChecks, MessageSquare, Send, Plus, Trash2, Play, Square, X } from 'lucide-react';
import { cx } from '@/lib/utils';
import { users } from '@/lib/mockData';
import { usePulseStore } from '@/store/usePulseStore';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';

export default function CardModal({ board, card, onClose }) {
  const { updateCard, deleteCard, activeTimer, setTimer } = usePulseStore();
  const [draft, setDraft] = useState(card);
  const [newItem, setNewItem] = useState('');
  const [comment, setComment] = useState('');
  const [suggested, setSuggested] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiItems, setAiItems] = useState([]);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const save = (updates) => {
    const next = { ...draft, ...updates };
    setDraft(next);
    updateCard(board.id, card.id, updates);
  };

  const startTimer = () => setTimer({ cardId: card.id, startedAt: Date.now() });
  const elapsed = activeTimer?.cardId === card.id ? Math.floor((Date.now() - activeTimer.startedAt) / 1000) : 0;

  useEffect(() => {
    if (!activeTimer) return undefined;
    const id = setInterval(() => setSuggested((s) => !s), 1000);
    return () => clearInterval(id);
  }, [activeTimer]);

  const addComment = () => {
    if (!comment.trim()) return;
    const next = [...draft.comments, { id: `cm-${Date.now()}`, author: users[0], text: comment, createdAt: 'just now' }];
    save({ comments: next });
    setComment('');
  };

  const generateSummary = () => {
    setSummaryLoading(true);
    setTimeout(() => {
      setSummaryLoading(false);
      setShowSummary(true);
    }, 1200);
  };

  return (
    <Modal title="Card details" width="max-w-3xl" onClose={onClose}>
      <div className="max-h-[80vh] overflow-y-auto p-5">
        <input
          value={draft.title}
          onChange={(e) => save({ title: e.target.value })}
          className="w-full text-xl font-bold outline-none border-b border-transparent focus:border-accent pb-2"
        />
        <div className="grid md:grid-cols-[1fr_240px] gap-6 mt-5">
          <div>
            <label className="text-xs font-bold text-textSecondary">Description</label>
            <textarea
              value={draft.description}
              onChange={(e) => save({ description: e.target.value })}
              placeholder="Add a description..."
              className="w-full h-24 mt-2 p-3 bg-panelAlt border border-border rounded-lg text-sm resize-none outline-none focus:ring-2 focus:ring-accent"
            />

            <div className="flex items-center justify-between mt-6 mb-3">
              <h3 className="font-bold flex items-center gap-2">
                <ListChecks size={17} />
                Checklist
              </h3>
              <Button
                variant="ghost"
                onClick={() => {
                  setAiLoading(true);
                  setTimeout(() => {
                    setAiItems(['Review acceptance criteria', 'Create test cases', 'Share with the team']);
                    setAiLoading(false);
                  }, 1200);
                }}
              >
                <Sparkles size={14} />
                {aiLoading ? 'Generating...' : 'Generate subtasks'}
              </Button>
            </div>
            {aiItems.length > 0 && (
              <div className="mb-3 p-3 bg-accent/20 border-l-2 border-accent rounded-r-lg text-sm">
                <div className="font-semibold mb-2">Suggested subtasks</div>
                {aiItems.map((i) => (
                  <div key={i} className="flex justify-between py-1">
                    <span>{i}</span>
                    <button
                      className="text-xs font-bold"
                      onClick={() => {
                        save({ checklist: [...draft.checklist, { id: `ck-${Date.now()}`, text: i, done: false }] });
                        setAiItems(aiItems.filter((x) => x !== i));
                      }}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <div className="h-2 bg-nested rounded-full mb-3">
              <div
                className="h-full bg-success rounded-full transition-all"
                style={{ width: `${draft.checklist.length ? (draft.checklist.filter((x) => x.done).length / draft.checklist.length) * 100 : 0}%` }}
              />
            </div>
            {draft.checklist.map((item) => (
              <div key={item.id} className="flex items-center gap-2 py-2 group">
                <input
                  type="checkbox"
                  checked={item.done}
                  onChange={() => save({ checklist: draft.checklist.map((x) => (x.id === item.id ? { ...x, done: !x.done } : x)) })}
                  className="accent-success"
                />
                <span className={cx('text-sm flex-1', item.done && 'line-through text-textSecondary')}>{item.text}</span>
                <button
                  onClick={() => save({ checklist: draft.checklist.filter((x) => x.id !== item.id) })}
                  className="opacity-0 group-hover:opacity-100 text-danger"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
            <div className="flex gap-2 mt-2">
              <input
                value={newItem}
                onChange={(e) => setNewItem(e.target.value)}
                placeholder="Add checklist item"
                className="flex-1 h-8 px-2 bg-panelAlt border border-border rounded text-xs"
              />
              <Button
                onClick={() => {
                  if (newItem) save({ checklist: [...draft.checklist, { id: `ck-${Date.now()}`, text: newItem, done: false }] });
                  setNewItem('');
                }}
              >
                Add
              </Button>
            </div>

            <div className="flex items-center justify-between mt-7 mb-3">
              <h3 className="font-bold flex items-center gap-2">
                <MessageSquare size={17} />
                Comments
              </h3>
              {draft.comments.length > 0 && !showSummary && (
                <Button variant="ghost" onClick={generateSummary}>
                  <Sparkles size={14} />
                  {summaryLoading ? 'Summarizing...' : 'Summarize comments'}
                </Button>
              )}
            </div>
            {showSummary && (
              <div className="p-3 bg-accent/20 border-l-2 border-accent rounded-r-lg text-sm mb-3">
                <div className="font-bold flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Sparkles size={14} />
                    AI Summary
                  </span>
                  <button onClick={() => setShowSummary(false)} className="text-xs text-textSecondary hover:text-textPrimary">
                    <X size={14} />
                  </button>
                </div>
                <p className="text-xs mt-1">
                  {draft.comments.length > 5
                    ? 'The team is aligning on the new direction, with research complete and testing planned next.'
                    : draft.comments.length > 0
                    ? `The team has ${draft.comments.length} ${draft.comments.length === 1 ? 'comment' : 'comments'} on this card. Key themes: coordination on next steps and shared ownership of the outcome.`
                    : ''}
                </p>
              </div>
            )}
            {draft.comments.map((c) => (
              <div key={c.id} className="flex gap-2 mb-3">
                <Avatar user={c.author} />
                <div className="bg-panelAlt rounded-lg p-2 flex-1">
                  <div className="text-xs font-bold">
                    {c.author.name} <span className="font-normal text-textSecondary ml-1">{c.createdAt}</span>
                  </div>
                  <div className="text-sm mt-1">{c.text}</div>
                </div>
              </div>
            ))}
            <div className="flex gap-2">
              <input
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addComment()}
                placeholder="Write a comment..."
                className="flex-1 h-9 px-3 bg-panelAlt border border-border rounded-lg text-sm"
              />
              <Button onClick={addComment}>
                <Send size={14} />
              </Button>
            </div>
          </div>

          <aside className="space-y-4">
            <div>
              <label className="text-xs font-bold text-textSecondary">Due date</label>
              <input
                type="date"
                value={draft.due_date}
                onChange={(e) => save({ due_date: e.target.value })}
                className="w-full h-9 mt-1 px-2 bg-panelAlt border border-border rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-textSecondary">Assignees</label>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {users.map((u) => (
                  <button
                    key={u.id}
                    onClick={() =>
                      save({
                        assignees: draft.assignees.some((a) => a.id === u.id)
                          ? draft.assignees.filter((a) => a.id !== u.id)
                          : [...draft.assignees, u],
                      })
                    }
                    className={cx(
                      'flex items-center gap-1.5 px-2 py-1.5 rounded-full text-xs border transition-all',
                      draft.assignees.some((a) => a.id === u.id) ? 'bg-accent/40 border-accent font-semibold' : 'bg-panelAlt border-border hover:border-textSecondary'
                    )}
                  >
                    <Avatar user={u} />
                    {u.name.split(' ')[0]}
                  </button>
                ))}
              </div>
              {draft.assignees.length === 0 && <p className="text-[11px] text-textSecondary mt-1.5 italic">No one assigned yet</p>}
            </div>
            <div>
              <label className="text-xs font-bold text-textSecondary">Time tracking</label>
              <div className="bg-panelAlt rounded-lg p-3 mt-1">
                <div className="font-mono font-bold text-lg">
                  {Math.floor((draft.time_logged_minutes || 0) / 60)}h {(draft.time_logged_minutes || 0) % 60}m
                </div>
                {activeTimer?.cardId === card.id ? (
                  <Button
                    variant="outline"
                    className="w-full mt-2"
                    onClick={() => {
                      save({ time_logged_minutes: draft.time_logged_minutes + Math.floor(elapsed / 60) });
                      setTimer(null);
                    }}
                  >
                    <Square size={13} />
                    Stop timer
                  </Button>
                ) : (
                  <Button variant="outline" className="w-full mt-2" onClick={startTimer}>
                    <Play size={13} />
                    Start timer
                  </Button>
                )}
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-textSecondary">Labels</label>
              <div className="flex flex-wrap gap-1 mt-2">
                {['Priority', 'Design', 'Research', 'Content'].map((l) => (
                  <button
                    key={l}
                    onClick={() => save({ labels: draft.labels.includes(l) ? draft.labels.filter((x) => x !== l) : [...draft.labels, l] })}
                    className={cx(
                      'text-[10px] px-2 py-1 rounded-full border transition-all',
                      draft.labels.includes(l) ? 'bg-accent border-accent font-semibold' : 'bg-panelAlt border-border hover:border-textSecondary'
                    )}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>
        {confirmDelete ? (
          <div className="mt-6 p-3 bg-danger/10 rounded-lg flex items-center justify-between text-sm">
            <span>Delete this card permanently?</span>
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => setConfirmDelete(false)}>
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  deleteCard(board.id, card.id);
                  onClose();
                }}
              >
                Delete
              </Button>
            </div>
          </div>
        ) : (
          <button onClick={() => setConfirmDelete(true)} className="mt-7 text-xs text-danger flex items-center gap-1 hover:underline">
            <Trash2 size={13} />
            Delete card
          </button>
        )}
      </div>
    </Modal>
  );
}
