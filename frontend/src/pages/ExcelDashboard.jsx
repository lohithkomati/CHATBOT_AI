import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from "recharts";

export default function ExcelDashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem("dashboardData");

    if (stored) {
      setData(JSON.parse(stored));
    } else {
      alert("No dashboard data found");
      window.location.href = "/workspace";
    }
  }, []);

  if (!data) {
    return (
      <div style={{ background: "#08142a", minHeight: "100vh", color: "white", padding: "20px" }}>
        Loading dashboard...
      </div>
    );
  }

  const colors = ["#2563eb", "#7c3aed", "#14b8a6", "#f59e0b", "#ef4444"];

  const summaryCards = data.summary_cards || {};
  const barChartData = Array.isArray(data.bar_chart) ? data.bar_chart : [];
  const pieChartData = Array.isArray(data.pie_chart) ? data.pie_chart : [];
  const previewData = Array.isArray(data.preview) ? data.preview : [];
  const columns = Array.isArray(data.columns) ? data.columns : [];

  return (
    <div style={{ background: "#08142a", minHeight: "100vh", color: "white", padding: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1>Excel / CSV Dashboard</h1>
        <button onClick={() => (window.location.href = "/workspace")}>
          Back to Workspace
        </button>
      </div>

      {/* Summary Cards */}
      <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", marginTop: "20px" }}>
        <div style={{ background: "#1e293b", padding: "20px", borderRadius: "10px", minWidth: "180px" }}>
          <h3>Total Rows</h3>
          <p>{summaryCards.total_rows ?? 0}</p>
        </div>

        <div style={{ background: "#1e293b", padding: "20px", borderRadius: "10px", minWidth: "180px" }}>
          <h3>Total Columns</h3>
          <p>{summaryCards.total_columns ?? 0}</p>
        </div>

        <div style={{ background: "#1e293b", padding: "20px", borderRadius: "10px", minWidth: "180px" }}>
          <h3>Numeric Columns</h3>
          <p>{summaryCards.numeric_columns ?? 0}</p>
        </div>

        <div style={{ background: "#1e293b", padding: "20px", borderRadius: "10px", minWidth: "180px" }}>
          <h3>Text Columns</h3>
          <p>{summaryCards.text_columns ?? 0}</p>
        </div>
      </div>

      {/* Charts */}
      <div style={{ display: "flex", gap: "20px", marginTop: "30px", flexWrap: "wrap" }}>
        <div
          style={{
            background: "#1e293b",
            padding: "20px",
            borderRadius: "10px",
            width: "48%",
            minWidth: "400px",
            height: "350px",
          }}
        >
          <h3>Average Values</h3>
          {barChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="85%">
              <BarChart data={barChartData}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#2563eb" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p>No numeric chart data available.</p>
          )}
        </div>

        <div
          style={{
            background: "#1e293b",
            padding: "20px",
            borderRadius: "10px",
            width: "48%",
            minWidth: "400px",
            height: "350px",
          }}
        >
          <h3>Category Distribution</h3>
          {pieChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="85%">
              <PieChart>
                <Pie
                  data={pieChartData}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={100}
                  label
                >
                  {pieChartData.map((entry, index) => (
                    <Cell key={index} fill={colors[index % colors.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p>No category chart data available.</p>
          )}
        </div>
      </div>

      {/* Preview Table */}
      <div
        style={{
          marginTop: "30px",
          background: "#1e293b",
          padding: "20px",
          borderRadius: "10px",
        }}
      >
        <h3>Preview Table</h3>

        {previewData.length > 0 && columns.length > 0 ? (
          <div style={{ overflowX: "auto" }}>
            <table
              border="1"
              cellPadding="10"
              style={{
                borderCollapse: "collapse",
                width: "100%",
                color: "white",
                marginTop: "10px",
              }}
            >
              <thead>
                <tr>
                  {columns.map((col) => (
                    <th key={col}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {previewData.map((row, idx) => (
                  <tr key={idx}>
                    {columns.map((col) => (
                      <td key={col}>{String(row[col] ?? "")}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>No preview data available.</p>
        )}
      </div>
    </div>
  );
}