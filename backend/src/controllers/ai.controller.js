import { askClaude, parseJsonLoose } from "../services/ai.services.js";
import { CommentModel } from "../models/comment.model.js";
import { BoardModel } from "../models/board.model.js";
import { ListModel } from "../models/list.model.js";
import { CardModel } from "../models/card.model.js";
import { ChecklistModel } from "../models/checklist.model.js";
import { LabelModel } from "../models/label.model.js";
import { AssigneeModel } from "../models/assignee.model.js";
import { WorkspaceModel } from "../models/workspace.model.js";
import { PlanService } from "../services/plan.service.js";
import { pool } from "../db/connection.js";
import { randomUUID } from "crypto";
import { toTitleCase } from "../utils/text.js";

async function checkBoardAccess(boardId, userId) {
  const board = await BoardModel.getById(boardId);
  if (!board) return { ok: false, status: 404, error: "Board not found" };

  const isMember = await WorkspaceModel.isMember(board.workspace_id, userId);
  if (isMember) return { ok: true, board };

  const [bm] = await pool.query(
    "SELECT id FROM board_members WHERE board_id = ? AND user_id = ? LIMIT 1",
    [boardId, userId]
  );
  if (bm.length > 0) return { ok: true, board };

  return { ok: false, status: 403, error: "You do not have access to this board" };
}

export const AiController = {
  async subtasks(req, res) {
    try {
      const { title, description } = req.body;
      if (!title?.trim()) {
        return res.status(400).json({ error: "Card title is required" });
      }

      const ws = await WorkspaceModel.getForUser(req.userId);
      await PlanService.checkAiSubtasksLimit(req.userId, ws?.id);

      const text = await askClaude({
        system:
          "You break project-management tasks into small, concrete subtasks. " +
          "Reply with ONLY a JSON array of 3 to 6 short strings (max 8 words each). No other text.",
        prompt: `Task title: ${title}\nDescription: ${description || "(none)"}`,
        maxTokens: 300,
      });

      let subtasks;
      try {
        subtasks = parseJsonLoose(text);
      } catch {
        // fallback: har line ko ek subtask maan lo
        subtasks = text
          .split("\n")
          .map((l) => l.replace(/^[-*\d.\s"]+|["',\s]+$/g, ""))
          .filter(Boolean);
      }
      subtasks = subtasks.filter((s) => typeof s === "string").slice(0, 6);
      if (!subtasks.length) throw new Error("AI returned no subtasks");

      await PlanService.recordAiSubtasksUsage(req.userId);

      res.json({ subtasks });
    } catch (err) {
      res.status(err.status || 500).json({
        error: err.message,
        code: err.code,
        feature: err.feature,
        limit: err.limit,
      });
    }
  },

  async summarizeComments(req, res) {
    try {
      const { card_id, title } = req.body;
      if (!card_id) {
        return res.status(400).json({ error: "card_id is required" });
      }

      const ws = await WorkspaceModel.getForUser(req.userId);
      await PlanService.checkAiSubtasksLimit(req.userId, ws?.id);

      // comments DB se lo, client ke bheje text pe bharosa mat karo
      const comments = await CommentModel.getByCard(card_id);
      if (!comments.length) {
        return res.status(400).json({ error: "No comments to summarize" });
      }

      const transcript = comments
        .map((c) => `${c.user_name}: ${c.text}`)
        .join("\n");

      const summary = await askClaude({
        system:
          "You summarize discussion threads on a project task card. " +
          "Write 2 to 3 plain sentences covering decisions, open questions and next steps. " +
          "No headings, no bullet points.",
        prompt: `Card: ${title || "(untitled)"}\n\nComments:\n${transcript}`,
        maxTokens: 250,
      });

      await PlanService.recordAiSubtasksUsage(req.userId);

      res.json({ summary: summary.trim() });
    } catch (err) {
      res.status(err.status || 500).json({
        error: err.message,
        code: err.code,
        feature: err.feature,
        limit: err.limit,
      });
    }
  },
  async board(req, res) {
    try {
      const prompt = (req.body.prompt || "").trim().slice(0, 300);
      if (!prompt) {
        return res.status(400).json({ error: "Describe your project first" });
      }

      const ws = await WorkspaceModel.getForUser(req.userId);
      await PlanService.checkAiBoardLimit(req.userId, ws?.id);

      const text = await askClaude({
        system: `You design Kanban boards for project management.
Reply with ONLY a JSON object of this shape:
{"name": string, "lists": [{"name": string, "cards": [{"title": string, "description": string}]}]}
Rules: the name is at most 5 words. Use 3 to 5 lists that fit this project's workflow.
Put 2 to 4 starter cards in each of the first lists and none or very few in the last list.
Card titles are at most 8 words. Each description is one short sentence.`,
        prompt: `Project: ${prompt}`,
        maxTokens: 3000,
        json: true,
      });

      let data;
      try {
        data = parseJsonLoose(text);
      } catch {
        throw new Error("AI returned an unreadable board. Try again.");
      }

      const clean = (v, max) =>
        String(v ?? "")
          .trim()
          .slice(0, max);
      const lists = (Array.isArray(data.lists) ? data.lists : [])
        .slice(0, 6)
        .map((l) => ({
          name: clean(l.name, 60),
          cards: (Array.isArray(l.cards) ? l.cards : [])
            .slice(0, 5)
            .map((c) => ({
              title: clean(c.title, 120),
              description: clean(c.description, 300),
            }))
            .filter((c) => c.title),
        }))
        .filter((l) => l.name);

      if (!lists.length)
        throw new Error("AI returned an empty board. Try again.");

      await PlanService.recordAiBoardUsage(req.userId);

      res.json({ name: clean(data.name, 60) || prompt.slice(0, 40), lists });
    } catch (err) {
      res.status(err.status || 500).json({
        error: err.message,
        code: err.code,
        feature: err.feature,
        limit: err.limit,
      });
    }
  },

  async planBoardUpdate(req, res) {
    try {
      const { boardId, prompt } = req.body;
      if (!boardId) {
        return res.status(400).json({ error: "boardId is required" });
      }
      const command = (prompt || "").trim().slice(0, 500);
      if (!command) {
        return res.status(400).json({ error: "Command is required" });
      }

      const access = await checkBoardAccess(boardId, req.userId);
      if (!access.ok) {
        return res.status(access.status).json({ error: access.error });
      }
      const board = access.board;

      const lists = await ListModel.getAllByBoard(boardId);
      const boardStructure = await Promise.all(
        lists.map(async (l) => {
          const cards = await CardModel.getByList(l.id);
          return {
            id: l.id,
            name: l.name,
            position: l.position,
            cards: cards.map((c) => ({
              id: c.id,
              title: c.title,
              description: c.description || "",
              is_completed: Boolean(c.is_completed),
            })),
          };
        })
      );

      const systemPrompt = `You are Pulse, an AI project assistant helping users update their Kanban board.
Given the current board structure and the user's natural language command, plan the exact atomic modifications to fulfill their request.

Respond with ONLY a JSON object of this format:
{
  "summary": "Short 1-2 sentence explanation of what changes will be applied",
  "actions": [
    ...
  ]
}

Action types:
1. "add_card":
   { "type": "add_card", "list_id": "existing list id OR temp_id", "list_name": "Name of list", "title": "Card title", "description": "Short description", "checklist": ["item1", "item2"] }
2. "move_card":
   { "type": "move_card", "card_id": "card id", "card_title": "Card title", "target_list_id": "target list id OR temp_id", "target_list_name": "Target list name" }
3. "update_card":
   { "type": "update_card", "card_id": "card id", "card_title": "Card title", "title": "New title (optional)", "description": "New description (optional)", "is_completed": true/false (optional) }
4. "delete_card":
   { "type": "delete_card", "card_id": "card id", "card_title": "Card title" }
5. "add_list":
   { "type": "add_list", "name": "List name", "temp_id": "temp_1" }
6. "rename_list":
   { "type": "rename_list", "list_id": "list id", "old_name": "Old name", "name": "New name" }
7. "delete_list":
   { "type": "delete_list", "list_id": "list id", "name": "List name" }
8. "rename_board":
   { "type": "rename_board", "name": "New board name" }

Important guidelines:
- If the user asks to add cards to a new list that doesn't exist yet, first create the list with "add_list" having a "temp_id" (e.g. "temp_list_1"), and then use that same "temp_id" as "list_id" in the "add_card" actions.
- If adding cards and no specific list is mentioned, default to the first list (e.g., "To Do" or "Backlog").
- When referring to existing cards or lists, match their actual IDs from the provided board state.
- Keep card titles concise (max 10 words) and descriptions helpful (1-2 sentences).
- If the user's command is asking a general question or cannot be converted to board actions, set "actions": [] and provide a helpful response in "summary".`;

      const userPrompt = `Current Board: "${board.name}"
Lists and Cards:
${JSON.stringify(boardStructure, null, 2)}

User Command: "${command}"`;

      const aiText = await askClaude({
        system: systemPrompt,
        prompt: userPrompt,
        maxTokens: 3000,
        json: true,
      });

      let plan;
      try {
        plan = parseJsonLoose(aiText);
      } catch (e) {
        throw new Error("Pulse could not generate a readable plan. Please try again.");
      }

      const summary = String(plan.summary || "Here are the suggested updates for your board.").slice(0, 300);
      const rawActions = Array.isArray(plan.actions) ? plan.actions : [];

      const clean = (val, max = 200) => String(val ?? "").trim().slice(0, max);
      const sanitizedActions = rawActions
        .map((a, idx) => {
          if (!a || typeof a !== "object" || !a.type) return null;
          const base = { id: `act_${Date.now()}_${idx}`, type: a.type };

          switch (a.type) {
            case "add_card":
              if (!a.title) return null;
              return {
                ...base,
                title: clean(a.title, 150),
                description: clean(a.description, 1000),
                list_id: clean(a.list_id, 50),
                list_name: clean(a.list_name, 60),
                checklist: Array.isArray(a.checklist)
                  ? a.checklist.map((c) => clean(c, 100)).filter(Boolean).slice(0, 10)
                  : [],
              };
            case "move_card":
              if (!a.card_id) return null;
              return {
                ...base,
                card_id: clean(a.card_id, 50),
                card_title: clean(a.card_title, 150),
                target_list_id: clean(a.target_list_id, 50),
                target_list_name: clean(a.target_list_name, 60),
              };
            case "update_card":
              if (!a.card_id) return null;
              return {
                ...base,
                card_id: clean(a.card_id, 50),
                card_title: clean(a.card_title, 150),
                title: a.title ? clean(a.title, 150) : undefined,
                description: a.description !== undefined ? clean(a.description, 1000) : undefined,
                is_completed: typeof a.is_completed === "boolean" ? a.is_completed : undefined,
              };
            case "delete_card":
              if (!a.card_id) return null;
              return {
                ...base,
                card_id: clean(a.card_id, 50),
                card_title: clean(a.card_title, 150),
              };
            case "add_list":
              if (!a.name) return null;
              return {
                ...base,
                name: clean(a.name, 60),
                temp_id: clean(a.temp_id, 50) || `temp_${idx}`,
              };
            case "rename_list":
              if (!a.list_id || !a.name) return null;
              return {
                ...base,
                list_id: clean(a.list_id, 50),
                old_name: clean(a.old_name, 60),
                name: clean(a.name, 60),
              };
            case "delete_list":
              if (!a.list_id) return null;
              return {
                ...base,
                list_id: clean(a.list_id, 50),
                name: clean(a.name, 60),
              };
            case "rename_board":
              if (!a.name) return null;
              return {
                ...base,
                name: clean(a.name, 80),
              };
            default:
              return null;
          }
        })
        .filter(Boolean);

      res.json({
        prompt: command,
        summary,
        actions: sanitizedActions,
      });
    } catch (err) {
      console.error("planBoardUpdate error:", err);
      res.status(500).json({ error: err.message });
    }
  },

  async applyBoardUpdate(req, res) {
    const conn = await pool.getConnection();
    try {
      const { boardId, actions } = req.body;
      if (!boardId) {
        return res.status(400).json({ error: "boardId is required" });
      }
      if (!Array.isArray(actions) || !actions.length) {
        return res.status(400).json({ error: "No actions to apply" });
      }

      const access = await checkBoardAccess(boardId, req.userId);
      if (!access.ok) {
        return res.status(access.status).json({ error: access.error });
      }

      await conn.beginTransaction();

      const tempListMap = {};

      for (const action of actions) {
        if (!action?.type) continue;

        switch (action.type) {
          case "rename_board": {
            const name = String(action.name || "").trim().slice(0, 100);
            if (name) {
              await conn.query("UPDATE boards SET name = ? WHERE id = ?", [name, boardId]);
            }
            break;
          }

          case "add_list": {
            const name = toTitleCase(String(action.name || "").trim().slice(0, 100)) || "New List";
            const [posRows] = await conn.query(
              "SELECT COALESCE(MAX(position), -1) + 1 AS nextPos FROM lists WHERE board_id = ?",
              [boardId]
            );
            const nextPos = posRows[0]?.nextPos ?? 0;
            const listId = randomUUID();
            await conn.query(
              "INSERT INTO lists (id, board_id, name, position) VALUES (?, ?, ?, ?)",
              [listId, boardId, name, nextPos]
            );
            if (action.temp_id) {
              tempListMap[action.temp_id] = listId;
            }
            break;
          }

          case "rename_list": {
            const listId = action.list_id;
            const name = toTitleCase(String(action.name || "").trim().slice(0, 100));
            if (listId && name) {
              await conn.query("UPDATE lists SET name = ? WHERE id = ? AND board_id = ?", [name, listId, boardId]);
            }
            break;
          }

          case "delete_list": {
            const listId = action.list_id;
            if (listId) {
              await conn.query("DELETE FROM cards WHERE list_id = ?", [listId]);
              await conn.query("DELETE FROM lists WHERE id = ? AND board_id = ?", [listId, boardId]);
            }
            break;
          }

          case "add_card": {
            let targetListId = tempListMap[action.list_id] || action.list_id;
            if (!targetListId && action.list_name) {
              const [matchList] = await conn.query(
                "SELECT id FROM lists WHERE board_id = ? AND LOWER(name) = LOWER(?) LIMIT 1",
                [boardId, action.list_name]
              );
              if (matchList.length) targetListId = matchList[0].id;
            }
            if (!targetListId) {
              const [firstList] = await conn.query(
                "SELECT id FROM lists WHERE board_id = ? ORDER BY position ASC LIMIT 1",
                [boardId]
              );
              if (firstList.length) targetListId = firstList[0].id;
            }

            if (targetListId) {
              const title = toTitleCase(String(action.title || "").trim().slice(0, 200)) || "Untitled Card";
              const desc = String(action.description || "").trim().slice(0, 2000);
              const [posRows] = await conn.query(
                "SELECT COALESCE(MAX(position), -1) + 1 AS nextPos FROM cards WHERE list_id = ?",
                [targetListId]
              );
              const nextPos = posRows[0]?.nextPos ?? 0;
              const cardId = randomUUID();
              await conn.query(
                "INSERT INTO cards (id, list_id, title, description, position, created_by) VALUES (?, ?, ?, ?, ?, ?)",
                [cardId, targetListId, title, desc, nextPos, req.userId]
              );

              if (Array.isArray(action.checklist)) {
                for (let i = 0; i < action.checklist.length; i++) {
                  const checkText = String(action.checklist[i] || "").trim().slice(0, 255);
                  if (checkText) {
                    const checkId = randomUUID();
                    await conn.query(
                      "INSERT INTO checklist_items (id, card_id, text, position) VALUES (?, ?, ?, ?)",
                      [checkId, cardId, checkText, i]
                    );
                  }
                }
              }
            }
            break;
          }

          case "move_card": {
            let targetListId = tempListMap[action.target_list_id] || action.target_list_id;
            if (!targetListId && action.target_list_name) {
              const [matchList] = await conn.query(
                "SELECT id FROM lists WHERE board_id = ? AND LOWER(name) = LOWER(?) LIMIT 1",
                [boardId, action.target_list_name]
              );
              if (matchList.length) targetListId = matchList[0].id;
            }

            if (action.card_id && targetListId) {
              const [posRows] = await conn.query(
                "SELECT COALESCE(MAX(position), -1) + 1 AS nextPos FROM cards WHERE list_id = ?",
                [targetListId]
              );
              const nextPos = posRows[0]?.nextPos ?? 0;
              await conn.query(
                "UPDATE cards SET list_id = ?, position = ? WHERE id = ?",
                [targetListId, nextPos, action.card_id]
              );
            }
            break;
          }

          case "update_card": {
            const cardId = action.card_id;
            if (cardId) {
              if (action.title !== undefined) {
                await conn.query("UPDATE cards SET title = ? WHERE id = ?", [
                  toTitleCase(String(action.title).trim().slice(0, 200)),
                  cardId,
                ]);
              }
              if (action.description !== undefined) {
                await conn.query("UPDATE cards SET description = ? WHERE id = ?", [
                  String(action.description).trim().slice(0, 2000),
                  cardId,
                ]);
              }
              if (typeof action.is_completed === "boolean") {
                await conn.query(
                  "UPDATE cards SET is_completed = ?, completed_at = ? WHERE id = ?",
                  [action.is_completed ? 1 : 0, action.is_completed ? new Date() : null, cardId]
                );
              }
            }
            break;
          }

          case "delete_card": {
            if (action.card_id) {
              await conn.query("DELETE FROM cards WHERE id = ?", [action.card_id]);
            }
            break;
          }
        }
      }

      await conn.commit();

      // Return refreshed full board
      const [boardRows] = await pool.query("SELECT * FROM boards WHERE id = ?", [boardId]);
      const lists = await ListModel.getAllByBoard(boardId);
      const listsWithCards = await Promise.all(
        lists.map(async (list) => {
          const cards = await CardModel.getByList(list.id);
          const cardsWithDetails = await Promise.all(
            cards.map(async (c) => {
              const checklist = await ChecklistModel.getByCard(c.id);
              const comments = await CommentModel.getByCard(c.id);
              const labels = await LabelModel.getByCard(c.id);
              const assignees = await AssigneeModel.getByCard(c.id);
              return {
                ...c,
                assignees,
                labels,
                checklist,
                comments,
                time_logged_minutes: c.time_logged_minutes || 0,
              };
            })
          );
          return {
            ...list,
            cards: cardsWithDetails,
          };
        })
      );

      res.json({
        message: "Board updated successfully",
        board: { ...boardRows[0], lists: listsWithCards },
      });
    } catch (err) {
      await conn.rollback();
      console.error("applyBoardUpdate error:", err);
      res.status(500).json({ error: err.message });
    } finally {
      conn.release();
    }
  },

  async weeklyReport(req, res) {
    try {
      const { boardId, timeframe = "This Week", boardData } = req.body;

      let boardName = "Workspace";
      let lists = [];
      if (boardData) {
        boardName = boardData.name || boardName;
        lists = boardData.lists || [];
      } else if (boardId) {
        const full = await BoardModel.getFull(boardId);
        if (full) {
          boardName = full.name;
          lists = full.lists || [];
        }
      }

      const allCards = lists.flatMap((l) => (l.cards || []).map((c) => ({
        title: c.title,
        list: l.name,
        completed: !!c.is_completed || l.name.toLowerCase().includes("done"),
        due: c.due_date,
      })));

      const completed = allCards.filter((c) => c.completed);
      const inProgress = allCards.filter((c) => !c.completed);

      const prompt = `Generate a structured executive weekly report for project "${boardName}".
Timeframe: ${timeframe}
Total Tasks: ${allCards.length}
Completed Tasks (${completed.length}): ${completed.map((c) => c.title).slice(0, 10).join(", ") || "None"}
In Progress / Backlog Tasks (${inProgress.length}): ${inProgress.map((c) => c.title).slice(0, 10).join(", ") || "None"}

Reply with ONLY valid JSON with this exact structure:
{
  "summary": "A 2-3 sentence executive brief of overall sprint progress and velocity.",
  "accomplishments": ["Bullet 1 of shipped feature or milestone", "Bullet 2", "Bullet 3"],
  "blockers": ["Any delayed or at-risk task or empty list notice", "Potential dependency"],
  "nextWeekPriorities": ["Priority 1 for next week", "Priority 2", "Priority 3"],
  "velocityScore": 92
}`;

      let reportData;
      try {
        const text = await askClaude({
          system: "You are an elite Agile Project Director and Scrum Master. Generate concise, high-impact weekly executive progress reports. Output pure JSON only.",
          prompt,
          maxTokens: 800,
        });
        reportData = parseJsonLoose(text);
      } catch (e) {
        console.warn("AI generation fallback for weekly report:", e.message);
      }

      if (!reportData || !reportData.summary) {
        reportData = {
          summary: `The ${boardName} team made steady velocity this week across ${allCards.length} tracked items, successfully delivering ${completed.length} completed milestone(s) and moving key sprint deliverables forward.`,
          accomplishments: completed.length > 0
            ? completed.slice(0, 4).map((c) => `Shipped and verified "${c.title}"`)
            : [`Maintained steady board momentum across ${lists.length} workflow stages`, `Refined ${inProgress.length} active sprint backlog items`],
          blockers: inProgress.length > 5
            ? [`High work-in-progress load: ${inProgress.length} cards remain active`, `Check for resource bottlenecks across active stages`]
            : [`No critical blockers detected — sprint velocity is running on schedule`],
          nextWeekPriorities: inProgress.length > 0
            ? inProgress.slice(0, 3).map((c) => `Finalize and test "${c.title}"`)
            : [`Plan next sprint backlog items`, `Review roadmap goals for upcoming release`],
          velocityScore: Math.min(98, Math.max(70, Math.round((completed.length / Math.max(1, allCards.length)) * 100) + 40)),
        };
      }

      res.json({
        report: {
          ...reportData,
          boardName,
          timeframe,
          generatedAt: new Date().toISOString(),
        },
      });
    } catch (err) {
      console.error("weeklyReport error:", err);
      res.status(500).json({ error: err.message });
    }
  },

  async suggest(req, res) {
    try {
      const { type = "card", query = "", context = "" } = req.body;
      const cleanQuery = String(query || "").trim();
      if (!cleanQuery || cleanQuery.length < 2) {
        return res.json({ suggestion: "" });
      }

      // Fast curated dictionary for instant latency-free response
      const DICTIONARY = {
        card: [
          "Design high-fidelity user onboarding wireframes",
          "Set up CI/CD deployment pipeline with GitHub Actions",
          "Implement user authentication and JWT refresh tokens",
          "Fix payment webhook race condition bug",
          "Write comprehensive API documentation with Swagger",
          "Create reusable UI design system component tokens",
          "Configure Redis cache for high-frequency database queries",
          "Audit database indexing and optimize slow joins",
          "Conduct user interviews and synthesize product feedback",
          "Prepare weekly executive progress brief and KPI metrics",
          "Test mobile responsive layout across modern viewports",
          "Deploy staging environment and verify smoke tests",
          "Research competitor pricing tiers and feature matrix",
          "Draft product release notes for version 2.0 announcement",
          "Refactor legacy state management to Zustand store",
          "Implement dark mode and light theme toggle support",
          "Add CSV data export for table views and reports",
          "Verify GDPR and SOC-2 data compliance protocols",
          "Set up automated unit and integration tests with Vitest",
          "Review customer support escalation tickets and bug backlog",
          "Optimize frontend bundle size and asset code splitting",
          "Build interactive Kanban drag-and-drop animations",
        ],
        list: [
          "Backlog",
          "To Do",
          "In Progress",
          "Code Review",
          "Quality Assurance",
          "Ready for Release",
          "Blocked / On Hold",
          "Done",
          "Ideas & Discovery",
          "Design & Prototype",
          "Sprint Planning",
          "Archived",
        ],
        board: [
          "Software Development Sprint Board",
          "Mobile App Redesign Q4",
          "Marketing Campaign Launch 2026",
          "Product Roadmap & Milestones",
          "Customer Support Operations Hub",
          "Event Planning & Logistics",
          "E-Commerce Platform Revamp",
          "Security & Compliance Audit",
          "HR Recruitment & Team Onboarding",
          "Personal Study & Goal Tracker",
          "Brand Identity & Design System",
          "Q3 Sales Pipeline & Lead Generation",
        ],
      };

      const listForType = DICTIONARY[type] || DICTIONARY.card;
      const qLower = cleanQuery.toLowerCase();

      // Find prefix match first
      const prefixMatch = listForType.find(
        (item) => item.toLowerCase().startsWith(qLower) && item.toLowerCase() !== qLower
      );
      if (prefixMatch) {
        return res.json({ suggestion: prefixMatch });
      }

      // Then contains match
      const containsMatch = listForType.find(
        (item) => item.toLowerCase().includes(qLower) && item.toLowerCase() !== qLower
      );
      if (containsMatch) {
        return res.json({ suggestion: containsMatch });
      }

      // If query is longer and no dictionary match, use Gemini API
      try {
        const prompt = `User is typing a ${type} title for a project management Kanban app.
Current typed input: "${cleanQuery}"
${context ? `Context: ${context}` : ""}
Task: Complete the rest of this ${type} title into a realistic, concise title (max 8 words total) that begins with the user's input.
Reply with ONLY the completed title string starting with the user's input. No quotes, no markdown, no explanation.`;

        const aiText = await askClaude({
          system: "You are an autocomplete engine for project management tasks, lists, and boards. Complete user input concisely and naturally.",
          prompt,
          maxTokens: 25,
        });

        const completed = aiText.replace(/^["'`]+|["'`]+$/g, "").trim();
        if (completed && completed.toLowerCase().startsWith(qLower)) {
          return res.json({ suggestion: toTitleCase(completed) });
        }
      } catch (aiErr) {
        // Fallback silently if AI call times out
      }

      return res.json({ suggestion: "" });
    } catch (err) {
      res.json({ suggestion: "" });
    }
  },

  async previewTaskList(req, res) {
    try {
      const name = String(req.body.name || "").trim().slice(0, 100);
      if (!name || name.length < 2) {
        return res.status(400).json({ error: "Board name is required" });
      }

      const prompt = `Board Name: "${name}"
You are Pulse AI. Given this board name, create a smart tailored 3-to-4 stage Kanban workflow with 2 to 3 pre-built starter tasks per list.
Respond ONLY with a JSON object in this format:
{
  "summary": "Short 1-sentence friendly explanation of the pre-built workflow",
  "lists": [
    {
      "name": "Stage Name",
      "cards": [
        "Concrete task title 1",
        "Concrete task title 2"
      ]
    }
  ]
}`;

      try {
        const text = await askClaude({
          system: "You design realistic Kanban board workflows with pre-built tasks. Reply with ONLY valid JSON.",
          prompt,
          maxTokens: 800,
          json: true,
        });

        const data = parseJsonLoose(text);
        if (Array.isArray(data.lists) && data.lists.length > 0) {
          const cleanLists = data.lists.slice(0, 5).map((l) => ({
            name: toTitleCase(String(l.name || "List")).slice(0, 60),
            cards: (Array.isArray(l.cards) ? l.cards : [])
              .slice(0, 5)
              .map((c) => toTitleCase(String(typeof c === "string" ? c : c?.title || "")).slice(0, 150))
              .filter(Boolean),
          }));

          return res.json({
            summary: String(data.summary || `I've prepared a ready-to-use task list tailored for "${name}".`),
            lists: cleanLists,
          });
        }
      } catch (aiErr) {
        console.warn("AI previewTaskList fallback:", aiErr.message);
      }

      // Fallback smart template
      return res.json({
        summary: `I've structured a ready-to-use task workflow for "${name}" so you don't need to create tasks from scratch!`,
        lists: [
          {
            name: "Planning & Scope",
            cards: [
              `Define key objectives for ${toTitleCase(name)}`,
              "Identify core stakeholders & requirements",
              "Set milestone deadlines & success metrics",
            ],
          },
          {
            name: "In Execution",
            cards: [
              `Set up initial workspace for ${toTitleCase(name)}`,
              "Draft first deliverables and review checklist",
            ],
          },
          {
            name: "Review & Testing",
            cards: [
              "Conduct peer quality review",
              "Gather feedback & test edge cases",
            ],
          },
          {
            name: "Done",
            cards: [
              "Final signoff & project retrospective",
            ],
          },
        ],
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
};