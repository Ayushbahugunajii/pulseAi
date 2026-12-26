import { Server } from "socket.io";

let ioInstance = null;
const onlineUsers = new Map(); // userId -> Set of socketIds

export function initSocketServer(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
      ],
      credentials: true,
      methods: ["GET", "POST", "PATCH", "DELETE"],
    },
  });

  ioInstance = io;

  io.on("connection", (socket) => {
    let currentUserId = null;

    // User identifies themselves upon connection
    socket.on("user:online", ({ userId, workspaceId }) => {
      if (!userId) return;
      currentUserId = userId;
      socket.join(`user:${userId}`);

      if (workspaceId) {
        socket.join(`workspace:${workspaceId}`);
      }

      if (!onlineUsers.has(userId)) {
        onlineUsers.set(userId, new Set());
      }
      onlineUsers.get(userId).add(socket.id);

      // Broadcast user is online
      io.emit("presence:update", {
        userId,
        status: "online",
      });

      // Send the current list of online users to the connected socket
      socket.emit("presence:list", Array.from(onlineUsers.keys()));
    });

    // Join channel room
    socket.on("join:channel", ({ channelId }) => {
      if (channelId) {
        socket.join(`channel:${channelId}`);
      }
    });

    // Leave channel room
    socket.on("leave:channel", ({ channelId }) => {
      if (channelId) {
        socket.leave(`channel:${channelId}`);
      }
    });

    // Typing indicators
    socket.on("typing:start", ({ channelId, userId, userName }) => {
      socket.to(`channel:${channelId}`).emit("user:typing", {
        channelId,
        userId,
        userName,
      });
    });

    socket.on("typing:stop", ({ channelId, userId }) => {
      socket.to(`channel:${channelId}`).emit("user:stopped_typing", {
        channelId,
        userId,
      });
    });

    // On disconnect
    socket.on("disconnect", () => {
      if (currentUserId && onlineUsers.has(currentUserId)) {
        const userSockets = onlineUsers.get(currentUserId);
        userSockets.delete(socket.id);
        if (userSockets.size === 0) {
          onlineUsers.delete(currentUserId);
          io.emit("presence:update", {
            userId: currentUserId,
            status: "offline",
          });
        }
      }
    });
  });

  return io;
}

export function getIO() {
  return ioInstance;
}

export function getOnlineUserIds() {
  return Array.from(onlineUsers.keys());
}

export function notifyTaskEvent({ type, workspaceId, channelId, card, user, recipientId = null }) {
  if (!ioInstance) return;
  // If specific recipient, notify user room
  if (recipientId) {
    ioInstance.to(`user:${recipientId}`).emit("task:notification", {
      type,
      card,
      user,
      timestamp: new Date(),
    });
  }

  // Also broadcast to channel if provided
  if (channelId) {
    ioInstance.to(`channel:${channelId}`).emit("task:channel_update", {
      type,
      card,
      user,
      timestamp: new Date(),
    });
  }
}
