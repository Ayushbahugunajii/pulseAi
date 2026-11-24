import { WorkspaceModel } from "../models/workspace.model.js";
import { AuthModel } from "../models/auth.model.js";
import { PlanService } from "../services/plan.service.js";

export const WorkspaceController = {
  async getMembers(req, res) {
    try {
      const members = await WorkspaceModel.getMembers(req.params.workspaceId);
      res.json(members);
    } catch (err) {
      res.status(err.status || 500).json({
        error: err.message,
        code: err.code,
        feature: err.feature,
        limit: err.limit,
      });
    }
  },

  async addMember(req, res) {
    try {
      const { workspaceId, userId, role } = req.body;
      if (!workspaceId || !userId) {
        return res
          .status(400)
          .json({ error: "workspaceId and userId are required" });
      }

      await PlanService.checkMemberLimit(workspaceId);

      await WorkspaceModel.addMember({
        workspaceId,
        userId,
        role: role || "member",
      });

      const user = await AuthModel.findById(userId);
      res.status(201).json({
        id: user.id,
        name: user.name,
        email: user.email,
        avatar_url: user.avatar_url,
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
