
import { useState, useEffect, useRef } from "react";
import "./App.css";

const API_URL = "http://127.0.0.1:8000";

function getTokenExpiration(token) {
  try {
    const payload = token.split(".")[1];
    const decodedPayload = atob(
      payload.replace(/-/g, "+").replace(/_/g, "/")
    );
    const data = JSON.parse(decodedPayload);
    return data.exp * 1000;
  } catch {
    return null;
  }
}

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [isLogin, setIsLogin] = useState(true);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [equipment, setEquipment] = useState([]);

  const [name, setName] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("Available");

  const [editId, setEditId] = useState(null);

  const [authLoading, setAuthLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [loadingEquipment, setLoadingEquipment] = useState(false);

  // Toast notification
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  function showToast(message, type = "success") {
    setToast({ message, type });

    if (toastTimer.current) {
      clearTimeout(toastTimer.current);
    }

    toastTimer.current = setTimeout(() => {
      setToast(null);
    }, 3000);
  }

  useEffect(() => {
    return () => clearTimeout(toastTimer.current);
  }, []);

  async function apiRequest(url, options = {}) {
    const response = await fetch(`${API_URL}${url}`, {
      ...options,
      headers: {
        ...options.headers,
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.status === 401 || response.status === 403) {
      logout();
      throw new Error("Session expired. Please login again.");
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Request failed");
    }

    return data;
  }

  // Login or registration
  async function handleSubmit(e) {
    e.preventDefault();
    setAuthLoading(true);

    const endpoint = isLogin ? "login" : "register";

    try {
      const response = await fetch(`${API_URL}/auth/${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        showToast(data.detail || "Authentication failed", "error");
        return;
      }

      if (isLogin) {
        localStorage.setItem("token", data.access_token);
        setToken(data.access_token);
        setPassword("");
        showToast("Login successful!");
      } else {
        showToast("Registration successful! Please login.");
        setIsLogin(true);
        setPassword("");
      }
    } catch (error) {
      showToast(error.message || "Cannot connect to server", "error");
    } finally {
      setAuthLoading(false);
    }
  }

  // Fetch equipment
  async function fetchEquipment() {
    setLoadingEquipment(true);

    try {
      const data = await apiRequest("/equipment");
      setEquipment(data);
    } catch (error) {
      console.log("Fetch error:", error.message);
    } finally {
      setLoadingEquipment(false);
    }
  }

  // Add or update equipment
  async function saveEquipment(e) {
    e.preventDefault();
    if (saving) return;

    setSaving(true);

    const equipmentData = { name, type, status };

    try {
      if (editId) {
        await apiRequest(`/equipment/${editId}`, {
          method: "PUT",
          body: JSON.stringify(equipmentData),
        });

        showToast("Equipment updated successfully!");
      } else {
        await apiRequest("/equipment", {
          method: "POST",
          body: JSON.stringify(equipmentData),
        });

        showToast("Equipment added successfully!");
      }

      clearForm();
      await fetchEquipment();
    } catch (error) {
      showToast(error.message, "error");
    } finally {
      setSaving(false);
    }
  }

  // Edit equipment
  function editEquipment(item) {
    setEditId(item.id);
    setName(item.name);
    setType(item.type);
    setStatus(item.status);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // Delete equipment
  async function deleteEquipment(id) {
    if (deletingId !== null) return;

    setDeletingId(id);

    try {
      await apiRequest(`/equipment/${id}`, {
        method: "DELETE",
      });

      showToast("Equipment deleted successfully!");
      await fetchEquipment();
    } catch (error) {
      showToast(error.message, "error");
    } finally {
      setDeletingId(null);
    }
  }

  // Clear form
  function clearForm() {
    setEditId(null);
    setName("");
    setType("");
    setStatus("Available");
  }

  // Logout
  function logout() {
    localStorage.removeItem("token");
    setToken(null);
    setEquipment([]);
    clearForm();
    setEmail("");
    setPassword("");
  }

  // Automatic logout at JWT expiration
  useEffect(() => {
    if (!token) return;

    const expirationTime = getTokenExpiration(token);

    if (!expirationTime || !Number.isFinite(expirationTime)) {
      logout();
      return;
    }

    const remainingTime = expirationTime - Date.now();

    if (remainingTime <= 0) {
      logout();
      return;
    }

    const timer = setTimeout(() => {
      showToast("Your session has expired. Please login again.", "error");
      logout();
    }, remainingTime);

    return () => clearTimeout(timer);
  }, [token]);

  // Load equipment and connect WebSocket
  useEffect(() => {
    if (!token) return;

    fetchEquipment();

    const socket = new WebSocket(
      `${API_URL.replace("http", "ws")}/ws?token=${encodeURIComponent(token)}`
    );

    socket.onopen = () => {
      console.log("WebSocket connected");
    };

    socket.onmessage = () => {
      fetchEquipment();
    };

    socket.onerror = (error) => {
      console.log("WebSocket error:", error);
    };

    socket.onclose = () => {
      console.log("WebSocket disconnected");
    };

    return () => socket.close();
  }, [token]);

  // Login and registration page
  if (!token) {
    return (
      <div className="auth-container">
        {toast && (
          <div className={`toast toast-${toast.type}`}>
            {toast.message}
          </div>
        )}

        <div className="auth-card">
          <div className="auth-brand">
            <h1>Equipment Tracker</h1>
            <p>Equipment Management System</p>
          </div>

          <div className="auth-heading">
            <h2>{isLogin ? "Welcome back" : "Create your account"}</h2>
            <p>
              {isLogin
                ? "Login to manage your equipment."
                : "Register to get started."}
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <label>Email address</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button type="submit" disabled={authLoading}>
              {authLoading
                ? isLogin ? "Logging in..." : "Creating account..."
                : isLogin ? "Login" : "Create account"}
            </button>
          </form>

          <div className="auth-switch">
            {isLogin
              ? "Don't have an account?"
              : "Already have an account?"}

            <button
              className="switch-button"
              type="button"
              disabled={authLoading}
              onClick={() => setIsLogin(!isLogin)}
            >
              {isLogin ? "Register" : "Login"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Dashboard calculations
  const totalEquipment = equipment.length;

  const availableEquipment = equipment.filter(
    (item) => item.status === "Available"
  ).length;

  const inUseEquipment = equipment.filter(
    (item) => item.status === "In Use"
  ).length;

  const maintenanceEquipment = equipment.filter(
    (item) => item.status === "Under Maintenance"
  ).length;

  return (
    <div className="app-container">
      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.message}
        </div>
      )}

      <header className="header">
        <div>
          <h1>Equipment Tracker</h1>
          <p>Manage and monitor your equipment</p>
        </div>

        <button className="logout-btn" onClick={logout}>
          Logout
        </button>
      </header>

      <main className="dashboard">
        <div className="page-heading">
          <div>
            <h2>Dashboard</h2>
            <p>Overview of your equipment inventory</p>
          </div>
        </div>

        <section className="summary">
          <div className="summary-card">
            <h3>Total Equipment</h3>
            <h2>{totalEquipment}</h2>
            <p>All registered equipment</p>
          </div>

          <div className="summary-card">
            <h3>Available</h3>
            <h2>{availableEquipment}</h2>
            <p>Ready for use</p>
          </div>

          <div className="summary-card">
            <h3>In Use</h3>
            <h2>{inUseEquipment}</h2>
            <p>Currently assigned</p>
          </div>
        </section>

        <div className="maintenance-info">
          <span>Equipment under maintenance</span>
          <strong>{maintenanceEquipment}</strong>
        </div>

        <section className="equipment-section">
          <div className="section-heading">
            <div>
              <h2>{editId ? "Edit Equipment" : "Add Equipment"}</h2>
              <p>
                {editId
                  ? "Update the equipment information."
                  : "Enter the details of your equipment."}
              </p>
            </div>
          </div>

          <form className="equipment-form" onSubmit={saveEquipment}>
            <input
              type="text"
              placeholder="Equipment name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              disabled={saving}
            />

            <input
              type="text"
              placeholder="Equipment type"
              value={type}
              onChange={(e) => setType(e.target.value)}
              required
              disabled={saving}
            />

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              disabled={saving}
            >
              <option value="Available">Available</option>
              <option value="In Use">In Use</option>
              <option value="Under Maintenance">Under Maintenance</option>
            </select>

            <button type="submit" disabled={saving}>
              {saving
                ? editId ? "Updating..." : "Adding..."
                : editId ? "Update Equipment" : "Add Equipment"}
            </button>

            {editId && (
              <button
                type="button"
                className="cancel-btn"
                onClick={clearForm}
                disabled={saving}
              >
                Cancel
              </button>
            )}
          </form>
        </section>

        <section className="equipment-section">
          <div className="section-heading">
            <div>
              <h2>Equipment Inventory</h2>
              <p>View and manage all registered equipment.</p>
            </div>

            <span className="record-count">
              {totalEquipment} records
            </span>
          </div>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Equipment Name</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {equipment.map((item) => (
                  <tr key={item.id}>
                    <td>#{item.id}</td>
                    <td className="equipment-name">{item.name}</td>
                    <td>{item.type}</td>

                    <td>
                      <span
                        className={`status ${
                          item.status === "Available"
                            ? "available"
                            : item.status === "In Use"
                            ? "in-use"
                            : "maintenance"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td className="action-cell">
                      <button
                        className="edit-btn"
                        onClick={() => editEquipment(item)}
                        disabled={deletingId !== null || saving}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-btn"
                        onClick={() => deleteEquipment(item.id)}
                        disabled={deletingId !== null || saving}
                      >
                        {deletingId === item.id ? "Deleting..." : "Delete"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {loadingEquipment && (
              <div className="empty-state">
                <p>Loading equipment...</p>
              </div>
            )}

            {!loadingEquipment && equipment.length === 0 && (
              <div className="empty-state">
                <h3>No equipment found</h3>
                <p>Add your first equipment using the form above.</p>
              </div>
            )}
          </div>
        </section>

        <footer className="dashboard-footer">
          Equipment Tracker · Inventory Management
        </footer>
      </main>
    </div>
  );
}

export default App;
