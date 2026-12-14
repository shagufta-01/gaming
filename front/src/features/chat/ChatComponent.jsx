// src/components/Chat.jsx
import React, { useRef, useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { getMyMessageApi } from "./chatApi";

// Helper: map server message -> UI message shape
function mapServerMessageToUi(msg, myUserId) {
  const fromMe =
    msg.senderType === "User" ||
    String(msg.senderId || msg.sender?._id) === String(myUserId);

  return {
    id: msg.id || msg._id || Date.now().toString(),
    fromMe,
    type: msg.type || "text",
    text: msg.text || "",
    fileUrl: msg.fileUrl || "",
    fileName: msg.fileName || "",
    fileSize: msg.fileSize || "",
    timestamp: msg.createdAt
      ? new Date(msg.createdAt).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })
      : new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
  };
}

function Chat({ socket }) {
  const dispatch = useDispatch();
  const myUserId = localStorage.getItem("udata");
const [page, setPage] = useState(1);
const [hasMore, setHasMore] = useState(true);
const [loadingMore, setLoadingMore] = useState(false);

const chatBodyRef = useRef(null);

  const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || "dfjapd5vb";
  const UPLOAD_PRESET = "ludo_preset";

  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");

  // attachment preview state
  const [attachmentPreview, setAttachmentPreview] = useState(null);
  // { kind, file, localUrl, fileName, fileSizeLabel, uploading }

  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState(null);

  const fileInputRef = useRef(null);
  const imageInputRef = useRef(null);
  const videoInputRef = useRef(null);

  const messagesEndRef = useRef(null);

  // ---------- helpers ----------

  const uploadToCloudinary = (file, kind, userId, onProgress) => {
    return new Promise((resolve, reject) => {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("upload_preset", UPLOAD_PRESET);
      if (userId) {
        const today = new Date().toISOString().slice(0, 10);
        fd.append("folder", `chat/${userId}/${today}`);
      }

      const xhr = new XMLHttpRequest();
      xhr.open(
        "POST",
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/auto/upload`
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

  const addLocalMessage = (partial) => {
    const newMessage = {
      id: Date.now().toString(),
      fromMe: true,
      type: partial.type || "text",
      text: partial.text,
      fileUrl: partial.fileUrl,
      fileName: partial.fileName,
      fileSize: partial.fileSize,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    setMessages((prev) => [...prev, newMessage]);
  };

  // ---------- effects ----------

  // Scroll to bottom when messages change
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  // Load existing messages from API on mount
  const loadMessages = (pageNum = 1, appendTop = false) => {
  dispatch(getMyMessageApi(pageNum)).then((res) => {
    const apiRes = res?.payload;
    if (!apiRes?.status) return;
console.log(apiRes,'api');
    const fetched = (apiRes.data.messages || []).map((m) =>
      mapServerMessageToUi(m, myUserId)
    );

    setMessages((prev) => {
      return appendTop ? [...fetched, ...prev] : fetched;
    });

    setPage(pageNum);
    setHasMore(fetched.length > 0);
    setLoadingMore(false);
  });
};

  useEffect(() => {
    loadMessages(1, false);
  }, [dispatch, myUserId]);

  // Listen for incoming messages from socket
  useEffect(() => {
    if (!socket) return;

    const handleIncoming = (msg) => {
      setMessages((prev) => [...prev, mapServerMessageToUi(msg, myUserId)]);
    };

    socket.on("chat:message", handleIncoming);

    return () => {
      socket.off("chat:message", handleIncoming);
    };
  }, [socket, myUserId]);

  useEffect(() => {
  const el = chatBodyRef.current;
  if (!el) return;

  const onScroll = () => {
    if (loadingMore || !hasMore) return;

    if (el.scrollTop < 30) {
      // close to top → load next page
      setLoadingMore(true);

      const oldHeight = el.scrollHeight;

      loadMessages(page + 1, true);

      setTimeout(() => {
        const newHeight = el.scrollHeight;
        el.scrollTop = newHeight - oldHeight;
      }, 150);
    }
  };

  el.addEventListener("scroll", onScroll);
  return () => el.removeEventListener("scroll", onScroll);
}, [page, hasMore, loadingMore]);


  // ---------- handlers: text ----------

  const handleSendText = () => {
    if (!text.trim() || !socket || !myUserId) return;

    const cleanText = text.trim();

    addLocalMessage({ type: "text", text: cleanText });

    socket.emit("user:sendMessage", {
      userId: myUserId,
      role: "User",
      type: "text",
      text: cleanText,
    });

    setText("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendText();
    }
  };

  // ---------- handlers: file/image/video ----------

  const handleFileChange = (e, kind) => {
    const file = e.target.files?.[0];
    if (!file || !myUserId) return;

    const localUrl = URL.createObjectURL(file);

    const sizeInKB = (file.size / 1024).toFixed(1);
    const sizeLabel =
      Number(sizeInKB) > 1024
        ? `${(Number(sizeInKB) / 1024).toFixed(1)} MB`
        : `${sizeInKB} KB`;

    setAttachmentPreview({
      kind, // "image" | "video" | "file"
      file,
      localUrl,
      fileName: file.name,
      fileSizeLabel: sizeLabel,
      uploading: false,
    });

    e.target.value = "";
  };

  const handleCancelAttachment = () => {
    setAttachmentPreview(null);
  };

  const handleSendAttachment = async () => {
    if (!attachmentPreview || !socket || !myUserId) return;

    const { kind, file, fileName, fileSizeLabel } = attachmentPreview;
    if (!file) return;

    try {
      setAttachmentPreview((prev) => prev && { ...prev, uploading: true });

      const fileUrl = await uploadToCloudinary(
        file,
        kind,
        myUserId,
        () => {}
      );

      // local UI message
      addLocalMessage({
        type: kind,
        fileUrl,
        fileName,
        fileSize: fileSizeLabel,
      });

      // send to server via socket
      socket.emit("user:sendMessage", {
        userId: myUserId,
        role: "User",
        type: kind,
        text: null,
        fileUrl,
        fileName,
        fileSize: fileSizeLabel,
      });

      setAttachmentPreview(null);
    } catch (err) {
      console.error("Upload/send error:", err);
      setAttachmentPreview((prev) => prev && { ...prev, uploading: false });
      // optionally show toast/alert
    }
  };

  // ---------- handlers: voice recording instead of audio file ----------

  const handleToggleRecording = async () => {
    if (isRecording && mediaRecorder) {
      mediaRecorder.stop();
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert("Audio recording not supported in this browser.");
      return;
    }

    try {
      // cancel any existing attachment preview
      setAttachmentPreview(null);

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks = [];

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      recorder.onstop = () => {
        setIsRecording(false);
        stream.getTracks().forEach((t) => t.stop());

        const blob = new Blob(chunks, { type: "audio/webm" });
        const fileName = `voice-${Date.now()}.webm`;
        const file = new File([blob], fileName, { type: "audio/webm" });
        const localUrl = URL.createObjectURL(blob);

        const sizeInKB = (file.size / 1024).toFixed(1);
        const sizeLabel =
          Number(sizeInKB) > 1024
            ? `${(Number(sizeInKB) / 1024).toFixed(1)} MB`
            : `${sizeInKB} KB`;

        setAttachmentPreview({
          kind: "audio",
          file,
          localUrl,
          fileName,
          fileSizeLabel: sizeLabel,
          uploading: false,
        });
      };

      setIsRecording(true);
      setMediaRecorder(recorder);
      recorder.start();
    } catch (err) {
      console.error("Recording error:", err);
      alert("Unable to start recording.");
    }
  };

  // ---------- render attachment preview ----------

  const renderAttachmentPreview = () => {
    if (!attachmentPreview) return null;
    const { kind, localUrl, fileName, fileSizeLabel, uploading } =
      attachmentPreview;

    return (
      <div className="chat-attachment-preview">
        <div className="cap-thumb">
          {kind === "image" && localUrl && (
            <img src={localUrl} alt={fileName || "image"} />
          )}

          {kind === "video" && localUrl && (
            <video src={localUrl} muted loop className="cap-video-thumb" />
          )}

          {kind === "audio" && (
            <div className="cap-audio">
              🎤 Voice message
              {fileSizeLabel && (
                <span className="cap-file-size"> • {fileSizeLabel}</span>
              )}
            </div>
          )}

          {kind === "file" && (
            <div className="cap-file">
              📄 {fileName || "Attachment"}
              {fileSizeLabel && (
                <span className="cap-file-size"> • {fileSizeLabel}</span>
              )}
            </div>
          )}
        </div>

        <div className="cap-actions">
          {uploading && <div className="cap-uploading">Uploading...</div>}

          <button
            type="button"
            className="cap-cancel-btn"
            onClick={handleCancelAttachment}
            disabled={uploading}
          >
            ✕
          </button>

          <button
            type="button"
            className="cap-send-btn"
            onClick={handleSendAttachment}
            disabled={uploading}
          >
            Send
          </button>
        </div>
      </div>
    );
  };

  // ---------- render ----------

  return (
    <div className="chat-wrapper">
      {/* HEADER */}
      <div className="chat-header">
        <div className="chat-header-left">
          <div className="chat-avatar">
            <span>MK</span>
          </div>
          <div>
            <div className="chat-name">Manish</div>
            <div className="chat-status">online</div>
          </div>
        </div>
        <div className="chat-header-right">
          <button className="icon-btn" title="Search">
            🔍
          </button>
          <button className="icon-btn" title="More">
            ⋮
          </button>
        </div>
      </div>

      {/* BODY */}
      <div className="chat-body" ref={chatBodyRef}>
        <div className="chat-bg-layer" />
        <div className="chat-messages">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`chat-row ${m.fromMe ? "from-me" : "from-them"}`}
            >
              <div className="chat-bubble">
                {m.type === "text" && (
                  <div className="chat-text">{m.text}</div>
                )}

                {m.type === "image" && m.fileUrl && (
                  <div className="chat-media">
                    <img src={m.fileUrl} alt={m.fileName || "image"} />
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
                      {m.fileName} {m.fileSize ? `• ${m.fileSize}` : ""}
                    </div>
                  </div>
                )}

                {m.type === "file" && m.fileUrl && (
                  <a
                    href={m.fileUrl}
                    download={m.fileName}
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

      {/* ATTACHMENT PREVIEW (WhatsApp-style bar) */}
      {renderAttachmentPreview()}

      {/* INPUT BAR */}
      <div className="chat-input-bar">
        <div className="chat-input-left">
          <button
            className="icon-btn"
            title="Attach file"
            onClick={() => fileInputRef.current?.click()}
          >
            📎
          </button>
          <button
            className="icon-btn"
            title="Image"
            onClick={() => imageInputRef.current?.click()}
          >
            🖼️
          </button>
          <button
            className="icon-btn"
            title="Video"
            onClick={() => videoInputRef.current?.click()}
          >
            🎬
          </button>
          {/* VOICE RECORD BUTTON (no file input) */}
          <button
            className={`icon-btn ${isRecording ? "recording" : ""}`}
            title={isRecording ? "Stop recording" : "Record voice"}
            onClick={handleToggleRecording}
          >
            🎤
          </button>
        </div>

        <input
          className="chat-input"
          placeholder="Type a message"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
        />

        <div className="chat-input-right">
          <button
            className="send-btn"
            onClick={handleSendText}
            disabled={!text.trim()}
          >
            ➤
          </button>
        </div>

        {/* Hidden File Inputs (image/video/file only) */}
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
    </div>
  );
}

export default Chat;
