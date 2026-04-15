import { useEffect, useState } from "react";
import api from "../api/api";

export default function Workspace() {
  const userId = Number(localStorage.getItem("user_id"));
  const userName = localStorage.getItem("name");

  const [chatId, setChatId] = useState(null);
  const [fileId, setFileId] = useState(null);
  const [file, setFile] = useState(null);
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!userId) {
      alert("Please login first");
      window.location.href = "/";
      return;
    }
    initWorkspace();
  }, []);

  const initWorkspace = async () => {
    await createChat();
    await loadHistory();
  };

  const createChat = async () => {
    try {
      const res = await api.post("/chat/new", {
        user_id: userId,
        title: "Document Chat",
      });

      setChatId(res.data.id);
      setFileId(null);
      setFile(null);
      setMessages([]);
    } catch (err) {
      console.log("CREATE CHAT ERROR:", err);
      alert("Failed to create chat");
    }
  };

  const loadHistory = async () => {
    try {
      const res = await api.get(`/chat/history/${userId}`);
      setHistory(res.data);
    } catch (err) {
      console.log("LOAD HISTORY ERROR:", err);
    }
  };

  const openChat = async (selectedChatId) => {
    try {
      const msgRes = await api.get(`/chat/${selectedChatId}`);
      const formattedMessages = msgRes.data.map((msg) => ({
        sender: msg.sender,
        text: msg.message,
      }));

      setChatId(selectedChatId);
      setMessages(formattedMessages);
      setFile(null);

      try {
        const fileRes = await api.get(`/files/by-chat/${selectedChatId}`);
        setFileId(fileRes.data.file_id);
      } catch {
        setFileId(null);
      }
    } catch (err) {
      console.log("OPEN CHAT ERROR:", err);
      alert("Failed to open chat");
    }
  };

  const handleFileChange = (e) => {
    const selectedFile =
      e.target.files && e.target.files[0] ? e.target.files[0] : null;
    console.log("Selected file object:", selectedFile);
    setFile(selectedFile);
  };

  const uploadPdf = async () => {
    if (!file) {
      alert("Please select a PDF first");
      return;
    }

    const fileName = file.name.toLowerCase();
    if (!fileName.endsWith(".pdf")) {
      alert("Please select a valid PDF file");
      return;
    }

    if (!chatId) {
      alert("Chat not created yet");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("user_id", userId);
      formData.append("chat_id", chatId);
      formData.append("file", file);

      const res = await api.post("/files/upload/pdf", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      console.log("UPLOAD PDF RESPONSE:", res.data);
      setFileId(res.data.file_id);
      alert(`PDF uploaded successfully. File ID: ${res.data.file_id}`);
      await loadHistory();
    } catch (err) {
      console.log("UPLOAD PDF ERROR:", err);
      console.log("UPLOAD PDF ERROR RESPONSE:", err.response);
      alert(err.response?.data?.detail || err.message || "PDF upload failed");
    }
  };

  const uploadExcel = async () => {
    if (!file) {
      alert("Please select an Excel or CSV file first");
      return;
    }

    const fileName = file.name.toLowerCase();
    const isValidTableFile =
      fileName.endsWith(".xlsx") ||
      fileName.endsWith(".xls") ||
      fileName.endsWith(".csv");

    if (!isValidTableFile) {
      alert("Please select a valid Excel or CSV file");
      return;
    }

    if (!chatId) {
      alert("Chat not created yet");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("user_id", userId);
      formData.append("chat_id", chatId);
      formData.append("file", file);

      const res = await api.post("/files/upload/excel", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      console.log("UPLOAD EXCEL RESPONSE:", res.data);

      const newFileId = res.data.file_id;
      setFileId(newFileId);

      alert(`Excel/CSV uploaded successfully. File ID: ${newFileId}. Now you can ask questions about this file.`);
      await loadHistory();
    } catch (err) {
      console.log("UPLOAD EXCEL ERROR:", err);
      console.log("UPLOAD EXCEL ERROR RESPONSE:", err.response);
      alert(err.response?.data?.detail || err.message || "Excel/CSV upload failed");
    }
  };

  const askQuestion = async () => {
    if (!question.trim()) {
      alert("Please enter a question");
      return;
    }

    if (!chatId) {
      alert("Chat not created yet");
      return;
    }

    try {
      setLoading(true);

      const currentQuestion = question;

      const res = await api.post("/ai/ask", {
        chat_id: chatId,
        file_id: fileId,
        question: currentQuestion,
      });

      console.log("AI RESPONSE:", res.data);

      setMessages((prev) => [
        ...prev,
        { sender: "user", text: currentQuestion },
        { sender: "bot", text: res.data.answer || "No answer returned" },
      ]);

      if (res.data.dashboard) {
        localStorage.setItem("dashboardData", JSON.stringify(res.data.dashboard));
        window.location.href = "/excel-dashboard";
        return;
      }

      setQuestion("");
      await loadHistory();
    } catch (err) {
      console.log("ASK ERROR:", err);
      console.log("ASK ERROR RESPONSE:", err.response);
      alert(err.response?.data?.detail || err.message || "Failed to get AI response");
    } finally {
      setLoading(false);
    }
  };

  const clearCurrentChat = async () => {
    if (!chatId) return;

    try {
      await api.delete(`/chat/${chatId}/clear`);
      setMessages([]);
      alert("Chat cleared");
    } catch (err) {
      console.log("CLEAR CHAT ERROR:", err);
      alert("Failed to clear chat");
    }
  };

  const exportChat = () => {
    if (!chatId) {
      alert("No chat to export");
      return;
    }

    window.open(`http://127.0.0.1:9000/export/chat/${chatId}`, "_blank");
  };

  const logout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  return (
    <div style={{ display: "flex", height: "100vh", background: "#08142a", color: "white" }}>
      <div
        style={{
          width: "260px",
          borderRight: "1px solid #1e3a5f",
          padding: "20px",
          overflowY: "auto",
        }}
      >
        <h2>DocuMind</h2>
        <p>{userName || `User ${userId}`}</p>

        <hr />

        <h4>Upload Document</h4>
        <input type="file" onChange={handleFileChange} />

        <p style={{ marginTop: "10px", fontSize: "14px" }}>
          Selected: {file ? file.name : "No file chosen"}
        </p>

        <div style={{ marginTop: "10px", display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <button onClick={uploadPdf}>Upload PDF</button>
          <button onClick={uploadExcel}>Upload Excel / CSV</button>
        </div>

        <hr />

        <button onClick={createChat}>New Chat</button>
        <button onClick={logout} style={{ marginLeft: "10px" }}>
          Logout
        </button>

        <hr />

        <h4>Chat History</h4>
        {history.length === 0 ? (
          <p>No previous chats</p>
        ) : (
          history.map((chat) => (
            <div
              key={chat.id}
              onClick={() => openChat(chat.id)}
              style={{
                cursor: "pointer",
                margin: "8px 0",
                padding: "8px",
                border: "1px solid #1e3a5f",
                borderRadius: "6px",
              }}
            >
              {chat.title} (ID: {chat.id})
            </div>
          ))
        )}
      </div>

      <div style={{ flex: 1, padding: "20px", display: "flex", flexDirection: "column" }}>
        <h2>AI Document Chat</h2>

        <div
          style={{
            flex: 1,
            border: "1px solid #1e3a5f",
            padding: "15px",
            overflowY: "auto",
            borderRadius: "8px",
          }}
        >
          {messages.length === 0 ? (
            <p>No messages yet.</p>
          ) : (
            messages.map((m, i) => (
              <div
                key={i}
                style={{
                  margin: "10px 0",
                  display: "flex",
                  justifyContent: m.sender === "user" ? "flex-end" : "flex-start",
                }}
              >
                <div
                  style={{
                    background: m.sender === "user" ? "#2563eb" : "#1e293b",
                    padding: "10px 14px",
                    borderRadius: "12px",
                    maxWidth: "60%",
                  }}
                >
                  <b>{m.sender}</b>: {m.text}
                </div>
              </div>
            ))
          )}

          {loading && <p>AI is thinking...</p>}
        </div>

        <div style={{ marginTop: "10px" }}>
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask about your PDF, Excel/CSV, or ask a general AI question..."
            style={{ width: "70%", marginRight: "10px" }}
          />

          <button onClick={askQuestion}>Send</button>
          <button onClick={clearCurrentChat} style={{ marginLeft: "10px" }}>
            Clear Chat
          </button>
        </div>
      </div>

      <div style={{ width: "260px", borderLeft: "1px solid #1e3a5f", padding: "20px" }}>
        <h3>Document Info</h3>

        <p>Chat ID: {chatId}</p>
        <p>File ID: {fileId ? fileId : "No file uploaded"}</p>
        <p>Selected File: {file ? file.name : "None"}</p>

        <hr />

        <button onClick={exportChat}>Export Chat</button>
      </div>
    </div>
  );
}