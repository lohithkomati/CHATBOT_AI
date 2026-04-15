import { useEffect, useState } from "react";
import api from "../api/api";

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [chats, setChats] = useState([]);
  const [files, setFiles] = useState([]);
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      const usersRes = await api.get("/admin/users");
      const chatsRes = await api.get("/admin/chats");
      const filesRes = await api.get("/admin/files");
      const messagesRes = await api.get("/admin/messages");

      setUsers(usersRes.data);
      setChats(chatsRes.data);
      setFiles(filesRes.data);
      setMessages(messagesRes.data);
    } catch (err) {
      console.log(err);
      alert("Failed to load admin data");
    }
  };

  return (
    <div style={{ padding: "20px", color: "white" }}>
      <h1>Admin Dashboard</h1>

      <h2>Summary</h2>
      <p>Total Users: {users.length}</p>
      <p>Total Chats: {chats.length}</p>
      <p>Total Files: {files.length}</p>
      <p>Total Messages: {messages.length}</p>

      <hr />

      <h2>Users</h2>
      {users.map((u) => (
        <p key={u.id}>
          {u.name} - {u.email} - {u.role}
        </p>
      ))}

      <hr />

      <h2>Chats</h2>
      {chats.map((c) => (
        <p key={c.id}>
          Chat ID: {c.id} | User ID: {c.user_id} | Title: {c.title}
        </p>
      ))}

      <hr />

      <h2>Files</h2>
      {files.map((f) => (
        <p key={f.id}>
          {f.file_name} ({f.file_type})
        </p>
      ))}

      <hr />

      <h2>Messages</h2>
      {messages.map((m) => (
        <p key={m.id}>
          {m.sender}: {m.message}
        </p>
      ))}
    </div>
  );
}