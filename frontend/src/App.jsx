import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Workspace from "./pages/Workspace";
import AdminDashboard from "./pages/AdminDashboard";
import ExcelDashboard from "./pages/ExcelDashboard";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/workspace" element={<Workspace />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/excel-dashboard" element={<ExcelDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;