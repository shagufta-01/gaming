// src/components/AdminChat.jsx
import React, { useState, useEffect, useRef } from "react";
import {
  getConversationsForStaffApi,
  getMessagesForUserApi,
} from "./chatMainCompApi";
import { useDispatch } from "react-redux";

function AdminChat({ socket }) {
  const dispatch = useDispatch();
  const chatBodyRef = useRef(null);
  const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || "djxrx0hfn";
  const UPLOAD_PRESET = "ludo_preset";

  // current admin/agent from storage
  const staffId =
    localStorage.getItem("udata") || localStorage.getItem("userId") || null;
  const staffRole = "Admin"; // or "Agent" – adjust if needed

  // USERS LIST (from conversations)
  const [users, setUsers] = useState([]); // [{id, name, avatar, status, lastmsg, lastMessageAtRaw}]
  const [search, setSearch] = useState("");
  const [selectedUserId, setSelectedUserId] = useState(null);

  const [pageByUser, setPageByUser] = useState({});
const [hasMoreByUser, setHasMoreByUser] = useState({});
const [loadingMore, setLoadingMore] = useState(false);


  // messagesByUser: { userId: [messages] }
  // message: { id, fromMe, type, text, fileUrl, fileName, fileSize, timestamp }
  const [messagesByUser, setMessagesByUser] = useState({});

  // recent chat users (ids)
  const [recentUserIds, setRecentUserIds] = useState([]);

  // For chat input (current conversation)
  const [text, setText] = useState("");

  // For media/files
  const [pendingAttachment, setPendingAttachment] = useState(null);
  /**
   * pendingAttachment:
   * {
   *   kind: "image" | "video" | "audio" | "file",
   *   file: File,
   *   localUrl: string | null,
   *   fileName: string,
   *   fileSize: string
   * }
   */

  const [uploading, setUploading] = useState(false);

  // voice recording
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef(null);

  // 🔹 Sidebar open/close (toggle between users list and chat)
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const fileInputRef = useRef(null);
  const imageInputRef = useRef(null);
  const videoInputRef = useRef(null);

  const messagesEndRef = useRef(null);

  const selectedUser = users.find((u) => u.id === selectedUserId) || null;

  // ---------------- Helpers -------------------

  const formatTime = (date) => {
    if (!date) return "";
    const d = typeof date === "string" ? new Date(date) : date;
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const buildAvatarInitials = (name) => {
    if (!name) return "U";
    const parts = name.trim().split(" ");
    if (parts.length === 1) return parts[0][0]?.toUpperCase() || "U";
    return (
      (parts[0][0] || "").toUpperCase() + (parts[1][0] || "").toUpperCase()
    );
  };

  const appendMessage = (userId, message) => {
    // add to messages
    setMessagesByUser((prev) => {
      const prevMessages = prev[userId] || [];
      return {
        ...prev,
        [userId]: [...prevMessages, message],
      };
    });

    // move user to top of recent list
    setRecentUserIds((prev) => {
      const filtered = prev.filter((id) => String(id) !== String(userId));
      return [userId, ...filtered];
    });

    // update user's lastmsg + time in sidebar
    setUsers((prev) => {
      const exists = prev.some((u) => String(u.id) === String(userId));
      if (!exists) {
        // if user not in list (new conversation from user), create simple stub
        const name = `User ${String(userId).slice(-4)}`;
        const avatar = buildAvatarInitials(name);
        return [
          {
            id: userId,
            name,
            avatar,
            status: "online",
            lastmsg:
              message.type === "text"
                ? message.text
                : `[${message.type.toUpperCase()}] ${
                    message.fileName || "Attachment"
                  }`,
            lastMessageAtRaw: new Date(),
          },
          ...prev,
        ];
      }

      // update existing user
      return prev.map((u) =>
        String(u.id) === String(userId)
          ? {
              ...u,
              lastmsg:
                message.type === "text"
                  ? message.text
                  : `[${message.type.toUpperCase()}] ${
                      message.fileName || "Attachment"
                    }`,
              lastMessageAtRaw: new Date(),
            }
          : u
      );
    });
  };

  // Scroll chat to bottom when messages or selected user changes
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messagesByUser, selectedUserId]);

  // Helper: get messages for current user
  const getMessagesForSelectedUser = () => {
    if (!selectedUserId) return [];
    return messagesByUser[selectedUserId] || [];
  };

  // -------------- Load conversation list on mount -----------------

  useEffect(() => {
    dispatch(getConversationsForStaffApi()).then((res) => {
      const payload = res?.payload;
      if (!payload?.status) return;

      const list = payload.data || [];

      // map to local users structure
      const mappedUsers = list
        .filter((c) => c.userId) // just in case
        .map((c) => {
          const name = c.name || `User ${c.phone || ""}`;
          return {
            id: c.userId,
            name,
            avatar: c.avatar || buildAvatarInitials(name),
            status: c.userStatus === "block" ? "Blocked" : "online",
            lastmsg: c.lastmsg || "",
            lastMessageAtRaw: c.lastMessageAt ? new Date(c.lastMessageAt) : null,
            phone: c.phone,
          };
        });

      setUsers(mappedUsers);
      setRecentUserIds(mappedUsers.map((u) => u.id));

      // optionally auto-select the first user (and load its messages)
      if (mappedUsers.length > 0) {
        const firstId = mappedUsers[0].id;
        setSelectedUserId(firstId);
        // load messages for first conversation
        loadMessagesForUser(firstId);
        setIsSidebarOpen(false);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch]);

  // -------------- Load messages when user selected -----------------

  const loadMessagesForUser = (userId, page = 1, appendTop = false) => {
  if (!userId) return;

  dispatch(getMessagesForUserApi(userId, page)).then((res) => {
    const payload = res?.payload;
    if (!payload?.status) return;

    const msgs = payload.data || [];
    const formatted = msgs.map((m) => {
      const senderId = typeof m.sender === "object" ? m.sender._id : m.sender;
      const fromMe =
        staffId && senderId
          ? String(senderId) === String(staffId) && m.senderType !== "User"
          : m.senderType !== "User";

      return {
        id: m._id,
        fromMe,
        type: m.type,
        text: m.text,
        fileUrl: m.fileUrl,
        fileName: m.fileName,
        fileSize: m.fileSize,
        timestamp: formatTime(m.createdAt),
      };
    });

    setMessagesByUser((prev) => {
      const prevMsgs = prev[userId] || [];

      return {
        ...prev,
        [userId]: appendTop ? [...formatted, ...prevMsgs] : formatted,
      };
    });

    // update pagination
    setPageByUser((prev) => ({ ...prev, [userId]: page }));
    setHasMoreByUser((prev) => ({
      ...prev,
      [userId]: msgs.length > 0, // backend will return empty when no more
    }));

    setLoadingMore(false);
  });
};


  // -------------- Socket listener: chat:message -----------------

  useEffect(() => {
    if (!socket) return;

    const handleChatMessage = (dto) => {
      if (!dto || !dto.userId) return;
      const userId = String(dto.userId);

      const fromMe =
        staffId && dto.senderId
          ? String(dto.senderId) === String(staffId) &&
            dto.senderType !== "User"
          : dto.senderType !== "User";

      const message = {
        id: dto.id,
        fromMe,
        type: dto.type,
        text: dto.text,
        fileUrl: dto.fileUrl,
        fileName: dto.fileName,
        fileSize: dto.fileSize,
        timestamp: formatTime(dto.createdAt),
      };

      appendMessage(userId, message);
    };

    socket.on("chat:message", handleChatMessage);

    return () => {
      socket.off("chat:message", handleChatMessage);
    };
  }, [socket, staffId]); // staffId only used for fromMe detection

  // -------------- Cloudinary uploader -----------------
  // NOTE: we use different resource types so PDFs (and other docs) open correctly
  const uploadToCloudinary = (file, kind, userId, onProgress) => {
    return new Promise((resolve, reject) => {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("upload_preset", UPLOAD_PRESET);
      if (userId) {
        const today = new Date().toISOString().slice(0, 10);
        fd.append("folder", `chat/${userId}/${today}`);
      }

      let resourceType = "raw";
      if (kind === "image") resourceType = "image";
      else if (kind === "video") resourceType = "video";
      else if (kind === "audio") resourceType = "video"; // Cloudinary stores audio under 'video'
      // 'file' stays as 'raw' so PDFs/docs open fine

      const xhr = new XMLHttpRequest();
      xhr.open(
        "POST",
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/${resourceType}/upload`
      );

      xhr.upload.onprogress = (evt) => {
        if (evt.lengthComputable && typeof onProgress === "function") {
          onProgress(Math.round((evt.loaded / evt.total) * 100));
        }
      };

      xhr.onload = () => {
        try {
          const res = JSON.parse(xhr.responseText);
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve(res.secure_url);
          } else {
            reject(new Error(res?.error?.message || "Upload failed"));
          }
        } catch {
          reject(new Error("Upload failed"));
        }
      };

      xhr.onerror = () => reject(new Error("Network error"));
      xhr.send(fd);
    });
  };

  // -------------- Handlers: text -----------------

  const handleSendText = () => {
    if (!text.trim() || !selectedUserId) return;
    if (!socket || !staffId || !staffRole) return;

    const payload = {
      staffId,
      role: staffRole,
      userId: selectedUserId,
      type: "text",
      text: text.trim(),
    };

    // server will save to DB and broadcast "chat:message"
    socket.emit("staff:sendMessage", payload);
    setText("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendText();
    }
  };

  // -------------- Handlers: file picking & preview -----------------

  const createSizeLabel = (sizeBytes) => {
    const sizeInKB = (sizeBytes / 1024).toFixed(1);
    return Number(sizeInKB) > 1024
      ? `${(Number(sizeInKB) / 1024).toFixed(1)} MB`
      : `${sizeInKB} KB`;
  };

  const handleFileChange = (e, kind) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !selectedUserId) return;

    const fileSize = createSizeLabel(file.size);
    const isPreviewable = kind === "image" || kind === "video";
    const localUrl = isPreviewable ? URL.createObjectURL(file) : null;

    setPendingAttachment({
      kind,
      file,
      localUrl,
      fileName: file.name,
      fileSize,
    });
  };

  const handleSendAttachment = async () => {
    if (!pendingAttachment || !selectedUserId) return;
    if (!socket || !staffId || !staffRole) return;

    const { kind, file, fileName, fileSize } = pendingAttachment;

    setUploading(true);
    try {
      const fileUrl = await uploadToCloudinary(
        file,
        kind,
        selectedUserId,
        () => {}
      );

      const payload = {
        staffId,
        role: staffRole,
        userId: selectedUserId,
        type: kind, // "image" | "video" | "audio" | "file"
        text: null,
        fileUrl,
        fileName,
        fileSize,
      };

      socket.emit("staff:sendMessage", payload);
      setPendingAttachment(null);
    } catch (err) {
      console.error("Upload/send error:", err);
    } finally {
      setUploading(false);
    }
  };

  // -------------- Voice recording -----------------

  const handleToggleRecord = async () => {
    if (isRecording) {
      // stop
      if (mediaRecorderRef.current) {
        mediaRecorderRef.current.stop();
      }
      setIsRecording(false);
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert("Audio recording is not supported in this browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      const chunks = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      mediaRecorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: "audio/webm" });
        const file = new File([blob], `voice-${Date.now()}.webm`, {
          type: "audio/webm",
        });

        const fileSize = createSizeLabel(file.size);
        const localUrl = URL.createObjectURL(file);

        setPendingAttachment({
          kind: "audio",
          file,
          localUrl,
          fileName: file.name,
          fileSize,
        });
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Error starting recording:", err);
    }
  };

  // -------------- User selection -----------------

  const handleSelectUser = (userId) => {
    setSelectedUserId(userId);

    // Update recent list
    setRecentUserIds((prev) => {
      const filtered = prev.filter((id) => String(id) !== String(userId));
      return [userId, ...filtered];
    });

    // load messages via API (first time or refresh)
    loadMessagesForUser(userId);

    // clear any pending media when switching conversation
    setPendingAttachment(null);
    setUploading(false);

    // 🔹 When user is clicked -> hide sidebar, show chat
    setIsSidebarOpen(false);
  };

  const filteredUsers = users.filter((u) => {
    const term = search.toLowerCase();
    return (
      u.name.toLowerCase().includes(term) ||
      String(u.phone || "").includes(term)
    );
  });


useEffect(() => {
  const el = chatBodyRef.current;
  if (!el) return;

  const handleScroll = () => {
    if (loadingMore) return;

    if (el.scrollTop < 50) {
      const currentPage = pageByUser[selectedUserId] || 1;
      const hasMore = hasMoreByUser[selectedUserId];

      if (!hasMore) return;

      setLoadingMore(true);

      // Save scroll height before loading new messages
      const oldHeight = el.scrollHeight;

      loadMessagesForUser(selectedUserId, currentPage + 1, true);

      setTimeout(() => {
        // Keep scroll position same after new messages come
        const newHeight = el.scrollHeight;
        el.scrollTop = newHeight - oldHeight;
      }, 100);
    }
  };

  el.addEventListener("scroll", handleScroll);
  return () => el.removeEventListener("scroll", handleScroll);
}, [selectedUserId, pageByUser, hasMoreByUser, loadingMore]);


  return (
    <div className="admin-chat-wrapper">
      {/* LEFT SIDE: User lists (only when isSidebarOpen === true) */}
      {isSidebarOpen && (
        <div className="admin-sidebar">
          <div className="admin-sidebar-header">
            <div className="admin-title">Admin Chat</div>
            <div className="admin-subtitle">Manage all user conversations</div>
          </div>

          {/* Search All Users */}
          <div className="admin-search-box">
            <input
              type="text"
              placeholder="Search users"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Recent Chats */}
          <div className="admin-section">
            <div className="admin-section-title">Recent chats</div>
            <div className="admin-user-list">
              {recentUserIds
                .map((id) => users.find((u) => u.id === id))
                .filter(Boolean)
                .map((user) => {
                  const lastMessages = messagesByUser[user.id] || [];
                  const lastMessage =
                    lastMessages.length > 0
                      ? lastMessages[lastMessages.length - 1]
                      : null;

                  return (
                    <div
                      key={user.id}
                      className={
                        "admin-user-item" +
                        (user.id === selectedUserId ? " selected" : "")
                      }
                      onClick={() => handleSelectUser(user.id)}
                    >
                      <div className="admin-avatar">
                        {/* style .admin-avatar img in CSS */}
                        <img src={user.avatar} alt={user.name} />
                      </div>
                      <div className="admin-user-info">
                        <div className="admin-user-name-row">
                          <span className="admin-user-name">{user.name}</span>
                          <span className="admin-user-time">
                            {lastMessage?.timestamp ||
                              (user.lastMessageAtRaw
                                ? formatTime(user.lastMessageAtRaw)
                                : "")}
                          </span>
                        </div>
                        <div className="admin-user-lastmsg">
                          {lastMessage
                            ? lastMessage.type === "text"
                              ? lastMessage.text
                              : `[${lastMessage.type.toUpperCase()}] ${
                                  lastMessage.fileName || "Attachment"
                                }`
                            : user.lastmsg || "No messages yet"}
                        </div>
                      </div>
                    </div>
                  );
                })}

              {recentUserIds.length === 0 && (
                <div className="admin-empty-text">No recent chats</div>
              )}
            </div>
          </div>

          {/* All Users */}
          <div className="admin-section all-users-section">
            <div className="admin-section-title">All users</div>
            <div className="admin-user-list all-users-list">
              {filteredUsers.map((user) => {
                const isSelected = user.id === selectedUserId;
                return (
                  <div
                    key={user.id}
                    className={
                      "admin-user-item small" + (isSelected ? " selected" : "")
                    }
                    onClick={() => handleSelectUser(user.id)}
                  >
                    <div className="admin-avatar small">
                      <img src={user.avatar} alt={user.name} />
                    </div>
                    <div className="admin-user-info">
                      <div className="admin-user-name">{user.name}</div>
                      <div className="admin-user-status">{user.status}</div>
                    </div>
                  </div>
                );
              })}
              {filteredUsers.length === 0 && (
                <div className="admin-empty-text">No users found</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* RIGHT SIDE: Chat Window (only when isSidebarOpen === false) */}
      {!isSidebarOpen && (
        <div className="admin-chat-main">
          {selectedUser ? (
            <>
              {/* CHAT HEADER */}
              <div className="chat-header admin-chat-header">
                <div className="chat-header-left">
                  {/* 🔹 Sidebar toggle button - go back to users list */}
                  <button
                    className="icon-btn sidebar-toggle-btn"
                    onClick={() => setIsSidebarOpen(true)}
                    title="Open user list"
                  >
                    ☰
                  </button>

                  <div className="chat-avatar">
                    <img src={selectedUser.avatar} alt={selectedUser.name} />
                  </div>
                  <div>
                    <div className="chat-name">{selectedUser.name}</div>
                    <div className="chat-status">{selectedUser.status}</div>
                  </div>
                </div>
                <div className="chat-header-right">
                  <button className="icon-btn" title="More">
                    ⋮
                  </button>
                </div>
              </div>

              {/* CHAT BODY */}
              <div className="chat-body" ref={chatBodyRef}>
                <div className="chat-bg-layer" />
                <div className="chat-messages">
                  {getMessagesForSelectedUser().map((m) => (
                    <div
                      key={m.id}
                      className={
                        "chat-row " + (m.fromMe ? "from-me" : "from-them")
                      }
                    >
                      <div className="chat-bubble">
                        {m.type === "text" && (
                          <div className="chat-text">{m.text}</div>
                        )}

                        {m.type === "image" && m.fileUrl && (
                          <div className="chat-media">
                            <img src={m.fileUrl} alt={m.fileName} />
                            {m.fileName && (
                              <div className="file-meta">{m.fileName}</div>
                            )}
                          </div>
                        )}

                        {m.type === "video" && m.fileUrl && (
                          <div className="chat-media">
                            <video src={m.fileUrl} controls />
                            {m.fileName && (
                              <div className="file-meta">{m.fileName}</div>
                            )}
                          </div>
                        )}

                        {m.type === "audio" && m.fileUrl && (
                          <div className="chat-media audio">
                            <audio src={m.fileUrl} controls />
                            <div className="file-meta">
                              {m.fileName}{" "}
                              {m.fileSize ? `• ${m.fileSize}` : ""}
                            </div>
                          </div>
                        )}

                        {m.type === "file" && m.fileUrl && (
                          <a
                            href={m.fileUrl}
                            download={m.fileName}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="file-bubble"
                          >
                            <div className="file-icon">📄</div>
                            <div className="file-info">
                              <div className="file-name">
                                {m.fileName || "Attachment"}
                              </div>
                              {m.fileSize && (
                                <div className="file-size">{m.fileSize}</div>
                              )}
                            </div>
                          </a>
                        )}

                        <div className="chat-meta">
                          <span className="chat-time">{m.timestamp}</span>
                          {m.fromMe && <span className="chat-ticks">✓✓</span>}
                        </div>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              </div>

              {/* MEDIA PREVIEW (like WhatsApp) */}
              {pendingAttachment && (
                <div className="chat-attachment-preview">
                  {/* add CSS for .chat-attachment-preview, .cap-thumb, .cap-info, .cap-actions */}
                  <div className="cap-thumb">
                    {pendingAttachment.kind === "image" &&
                      pendingAttachment.localUrl && (
                        <img
                          src={pendingAttachment.localUrl}
                          alt={pendingAttachment.fileName}
                        />
                      )}

                    {pendingAttachment.kind === "video" &&
                      pendingAttachment.localUrl && (
                        <video src={pendingAttachment.localUrl} controls />
                      )}

                    {pendingAttachment.kind === "audio" && (
                      <div className="cap-audio">
                        🎤 Voice message{" "}
                        <span className="cap-file-size">
                          ({pendingAttachment.fileSize})
                        </span>
                      </div>
                    )}

                    {pendingAttachment.kind === "file" && (
                      <div className="cap-file">
                        📄 {pendingAttachment.fileName}
                        <span className="cap-file-size">
                          {" "}
                          ({pendingAttachment.fileSize})
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="cap-actions">
                    {uploading ? (
                      <div className="cap-uploading">
                        {/* style this as loader/spinner */}
                        Uploading...
                      </div>
                    ) : (
                      <>
                        <button
                          className="cap-cancel-btn"
                          onClick={() => setPendingAttachment(null)}
                        >
                          ✕
                        </button>
                        <button
                          className="cap-send-btn"
                          onClick={handleSendAttachment}
                        >
                          Send
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* INPUT BAR */}
              <div className="chat-input-bar">
                <div className="chat-input-left">
                  <button
                    className="icon-btn"
                    title="Attach file"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                  >
                    📎
                  </button>
                  <button
                    className="icon-btn"
                    title="Image"
                    onClick={() => imageInputRef.current?.click()}
                    disabled={uploading}
                  >
                    🖼️
                  </button>
                  <button
                    className="icon-btn"
                    title="Video"
                    onClick={() => videoInputRef.current?.click()}
                    disabled={uploading}
                  >
                    🎬
                  </button>

                  {/* VOICE RECORD ICON */}
                  <button
                    className={
                      "icon-btn" + (isRecording ? " recording" : "")
                    }
                    title={isRecording ? "Stop recording" : "Record voice"}
                    onClick={handleToggleRecord}
                    disabled={uploading}
                  >
                    🎤
                  </button>
                </div>

                <input
                  className="chat-input"
                  placeholder="Type a message to user"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={uploading}
                />

                <div className="chat-input-right">
                  {uploading ? (
                    <div className="uploading-dot">...</div>
                  ) : (
                    <button
                      className="send-btn"
                      onClick={handleSendText}
                      disabled={!text.trim()}
                    >
                      ➤
                    </button>
                  )}
                </div>

                {/* Hidden file inputs */}
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden-file-input"
                  onChange={(e) => handleFileChange(e, "file")}
                />
                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden-file-input"
                  onChange={(e) => handleFileChange(e, "image")}
                />
                <input
                  ref={videoInputRef}
                  type="file"
                  accept="video/*"
                  className="hidden-file-input"
                  onChange={(e) => handleFileChange(e, "video")}
                />
              </div>
            </>
          ) : (
            <div className="admin-chat-empty">
              <div className="admin-chat-empty-inner">
                <div className="admin-chat-empty-icon">💬</div>
                <div className="admin-chat-empty-title">
                  Select a user to start chatting
                </div>
                <div className="admin-chat-empty-text">
                  Choose a user from the user list.
                </div>
                <button
                  className="send-btn"
                  onClick={() => setIsSidebarOpen(true)}
                  style={{ marginTop: 10 }}
                >
                  Open user list
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default AdminChat;
