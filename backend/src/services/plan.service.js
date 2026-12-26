import { pool } from "../db/connection.js";
import { randomUUID } from "crypto";

export const PlanService = {
  /**
   * Resolves the effective plan for a workspace.
   * If plan is expired, it falls back to 'free'.
   */
  async getEffectivePlan(workspaceId) {
    if (!workspaceId) return { plan: "free", is_premium: false, expires_at: null };

    try {
      const [rows] = await pool.query(
        "SELECT id, plan, plan_expires_at, auto_sync_sipper FROM workspaces WHERE id = ?",
        [workspaceId]
      );
      if (!rows.length) {
        return { plan: "free", is_premium: false, expires_at: null, auto_sync_sipper: false };
      }

      const ws = rows[0];
      const rawPlan = ws.plan || "free";
      const expiresAt = ws.plan_expires_at ? new Date(ws.plan_expires_at) : null;

      if (rawPlan !== "free" && expiresAt && expiresAt < new Date()) {
        return {
          plan: "free",
          raw_plan: rawPlan,
          is_premium: false,
          expires_at: ws.plan_expires_at,
          is_expired: true,
          auto_sync_sipper: false,
        };
      }

      const isPremium = rawPlan === "monthly" || rawPlan === "yearly";
      return {
        plan: isPremium ? rawPlan : "free",
        raw_plan: rawPlan,
        is_premium: isPremium,
        expires_at: ws.plan_expires_at,
        is_expired: false,
        auto_sync_sipper: Boolean(isPremium && ws.auto_sync_sipper),
      };
    } catch (err) {
      console.error("PlanService.getEffectivePlan fallback:", err.message);
      return { plan: "free", is_premium: false, expires_at: null, auto_sync_sipper: false };
    }
  },

  /**
   * Gets complete plan details, limits and current usage for a workspace and user.
   */
  async getPlanDetails(workspaceId, userId) {
    const planInfo = await this.getEffectivePlan(workspaceId);
    const isPremium = planInfo.is_premium;

    let boardsCount = 0;
    let membersCount = 0;

    if (workspaceId) {
      const [boardRows] = await pool.query(
        "SELECT COUNT(*) AS total FROM boards WHERE workspace_id = ?",
        [workspaceId]
      );
      boardsCount = Number(boardRows[0]?.total || 0);

      const [memberRows] = await pool.query(
        "SELECT COUNT(*) AS total FROM workspace_members WHERE workspace_id = ?",
        [workspaceId]
      );
      membersCount = Number(memberRows[0]?.total || 0);
    }

    let aiTodayCount = 0;
    let aiBoardTotal = 0;

    if (userId) {
      try {
        const [aiTodayRows] = await pool.query(
          "SELECT count FROM ai_usage WHERE user_id = ? AND usage_date = CURDATE() AND kind = 'subtasks_comments'",
          [userId]
        );
        aiTodayCount = Number(aiTodayRows[0]?.count || 0);

        const [aiBoardRows] = await pool.query(
          "SELECT SUM(count) AS total FROM ai_usage WHERE user_id = ? AND kind = 'board_generation'",
          [userId]
        );
        aiBoardTotal = Number(aiBoardRows[0]?.total || 0);
      } catch (err) {
        console.error("PlanService ai_usage fallback:", err.message);
      }
    }

    return {
      plan: planInfo.plan,
      raw_plan: planInfo.raw_plan || planInfo.plan,
      is_premium: isPremium,
      expires_at: planInfo.expires_at,
      is_expired: Boolean(planInfo.is_expired),
      auto_sync_sipper: Boolean(planInfo.auto_sync_sipper),
      limits: {
        boards: Infinity,
        members: isPremium ? Infinity : 5,
        ai_subtasks_comments_per_day: isPremium ? 100 : 5,
        ai_board_generation_total: isPremium ? Infinity : 2,
        views: isPremium
          ? ["board", "workload", "timeline", "analytics", "burndown", "dependencies"]
          : ["board", "workload", "timeline", "analytics"],
        templates_free: isPremium ? Infinity : 4,
        automations: isPremium ? Infinity : 2,
        board_colors: isPremium ? "unlimited" : "presets_5",
        export_csv: isPremium,
        slack_auto_channel: true,
        slack_auto_sync: isPremium,
      },
      usage: {
        boards: boardsCount,
        members: membersCount,
        ai_subtasks_comments_today: aiTodayCount,
        ai_board_generation_total: aiBoardTotal,
      },
    };
  },

  /**
   * Enforces workspace members limit (Free: max 5).
   */
  async checkMemberLimit(workspaceId) {
    const { is_premium } = await this.getEffectivePlan(workspaceId);
    if (is_premium) return;

    const [rows] = await pool.query(
      "SELECT COUNT(*) AS total FROM workspace_members WHERE workspace_id = ?",
      [workspaceId]
    );
    const count = Number(rows[0]?.total || 0);
    if (count >= 5) {
      const err = new Error(
        "You've reached the limit of 5 members on the Free plan. Upgrade to Premium for unlimited workspace members."
      );
      err.status = 403;
      err.code = "PLAN_LIMIT";
      err.feature = "members";
      err.limit = 5;
      throw err;
    }
  },

  /**
   * Enforces daily AI subtasks & comment summaries (Free: 5/day, Premium: 100/day).
   */
  async checkAiSubtasksLimit(userId, workspaceId) {
    const { is_premium } = await this.getEffectivePlan(workspaceId);
    const limit = is_premium ? 100 : 5;

    const [rows] = await pool.query(
      "SELECT count FROM ai_usage WHERE user_id = ? AND usage_date = CURDATE() AND kind = 'subtasks_comments'",
      [userId]
    );
    const current = Number(rows[0]?.count || 0);

    if (current >= limit) {
      const err = new Error(
        `You've reached your daily AI limit of ${limit} subtask & comment summaries on the ${
          is_premium ? "Premium" : "Free"
        } plan.`
      );
      err.status = 403;
      err.code = "PLAN_LIMIT";
      err.feature = "ai_subtasks_comments";
      err.limit = limit;
      throw err;
    }
  },

  /**
   * Records usage for AI subtasks & comment summaries.
   */
  async recordAiSubtasksUsage(userId) {
    if (!userId) return;
    const id = randomUUID();
    await pool.query(
      `INSERT INTO ai_usage (id, user_id, usage_date, kind, count)
       VALUES (?, ?, CURDATE(), 'subtasks_comments', 1)
       ON DUPLICATE KEY UPDATE count = count + 1`,
      [id, userId]
    );
  },

  /**
   * Enforces lifetime AI board generation (Free: 2 total, Premium: unlimited).
   */
  async checkAiBoardLimit(userId, workspaceId) {
    const { is_premium } = await this.getEffectivePlan(workspaceId);
    if (is_premium) return;

    const [rows] = await pool.query(
      "SELECT SUM(count) AS total FROM ai_usage WHERE user_id = ? AND kind = 'board_generation'",
      [userId]
    );
    const total = Number(rows[0]?.total || 0);

    if (total >= 2) {
      const err = new Error(
        "You've reached your limit of 2 AI board generations on the Free plan. Upgrade to Premium for unlimited AI boards."
      );
      err.status = 403;
      err.code = "PLAN_LIMIT";
      err.feature = "ai_board_generation";
      err.limit = 2;
      throw err;
    }
  },

  /**
   * Records usage for AI board generation.
   */
  async recordAiBoardUsage(userId) {
    if (!userId) return;
    const id = randomUUID();
    await pool.query(
      `INSERT INTO ai_usage (id, user_id, usage_date, kind, count)
       VALUES (?, ?, CURDATE(), 'board_generation', 1)
       ON DUPLICATE KEY UPDATE count = count + 1`,
      [id, userId]
    );
  },

  /**
   * Enforces CSV export permission (Premium only).
   */
  async checkExportCsvAllowed(workspaceId) {
    const { is_premium } = await this.getEffectivePlan(workspaceId);
    if (!is_premium) {
      const err = new Error(
        "Exporting boards to CSV is a Premium feature. Upgrade to export your boards."
      );
      err.status = 403;
      err.code = "PLAN_LIMIT";
      err.feature = "export_csv";
      err.limit = 0;
      throw err;
    }
  },

  /**
   * Enforces automatic board member synchronization to Sipper channels (Premium only).
   */
  async checkSlackAutoSyncAllowed(workspaceId) {
    const { is_premium } = await this.getEffectivePlan(workspaceId);
    if (!is_premium) {
      const err = new Error(
        "Automatically adding board members to their associated Sipper channel is a Premium feature. Free users can invite channel members manually."
      );
      err.status = 403;
      err.code = "PLAN_LIMIT";
      err.feature = "slack_auto_sync";
      err.limit = 0;
      throw err;
    }
  },

  /**
   * Activates a plan with key verification.
   * Can be replaced by / extended with Razorpay payment webhook.
   */
  async activatePlan({ workspaceId, userId, plan, key }) {
    if (!workspaceId) {
      const err = new Error("Workspace not found");
      err.status = 400;
      throw err;
    }

    if (!["monthly", "yearly"].includes(plan)) {
      const err = new Error("Invalid plan selected. Choose 'monthly' or 'yearly'.");
      err.status = 400;
      throw err;
    }

    const expectedKey = process.env.PREMIUM_ACTIVATION_KEY;
    if (!expectedKey || String(key).trim() !== expectedKey.trim()) {
      const err = new Error("Invalid activation key. Please check and try again.");
      err.status = 400;
      throw err;
    }

    const daysToAdd = plan === "yearly" ? 365 : 30;
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + daysToAdd);

    await pool.query(
      "UPDATE workspaces SET plan = ?, plan_expires_at = ? WHERE id = ?",
      [plan, expiresAt, workspaceId]
    );

    return this.getPlanDetails(workspaceId, userId);
  },
};
