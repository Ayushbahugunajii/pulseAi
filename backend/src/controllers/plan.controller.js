import { PlanService } from "../services/plan.service.js";
import { WorkspaceModel } from "../models/workspace.model.js";

export const PlanController = {
  async getPlan(req, res) {
    try {
      const workspace = await WorkspaceModel.getForUser(req.userId);
      const workspaceId = workspace?.id || null;
      const planDetails = await PlanService.getPlanDetails(workspaceId, req.userId);
      res.json(planDetails);
    } catch (err) {
      res.status(err.status || 500).json({
        error: err.message,
        code: err.code,
        feature: err.feature,
        limit: err.limit,
      });
    }
  },

  async activate(req, res) {
    try {
      const { plan, key } = req.body;
      const workspace = await WorkspaceModel.getForUser(req.userId);
      if (!workspace) {
        return res.status(404).json({ error: "Workspace not found for user" });
      }

      const updatedPlan = await PlanService.activatePlan({
        workspaceId: workspace.id,
        userId: req.userId,
        plan,
        key,
      });

      res.json({
        message: `Plan upgraded to ${plan === "yearly" ? "Yearly" : "Monthly"} successfully!`,
        plan: updatedPlan,
      });
    } catch (err) {
      res.status(err.status || 500).json({
        error: err.message,
        code: err.code,
        feature: err.feature,
        limit: err.limit,
      });
    }
  },
};
