import AuditLog from "../models/AuditLog.js";

export async function createAuditLog({ user, action, entityType, entityId, metadata, req }) {
  try {
    await AuditLog.create({
      user: user || null,
      action,
      entityType: entityType || null,
      entityId: entityId || null,
      metadata: metadata || {},
      ip: req?.ip || "",
      userAgent: req?.headers?.["user-agent"] || "",
    });
  } catch (error) {
    console.log("Audit log error:", error);
  }
}

export function auditMiddleware(action, entityType) {
  return (req, res, next) => {
    const originalJson = res.json.bind(res);
    res.json = function (body) {
      if (res.statusCode < 400 && body?.success) {
        const entityId = req.params?.id || body?.data?._id || null;
        createAuditLog({
          user: req.user?.id,
          action,
          entityType,
          entityId,
          metadata: { method: req.method, path: req.originalUrl },
          req,
        });
      }
      return originalJson(body);
    };
    next();
  };
}
