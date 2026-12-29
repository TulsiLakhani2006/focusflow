
import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import DigitalClock from "./pages/DigitalClock";
import FocusTimer from "./pages/FocusTimer";
import MyTasks from "./pages/MyTasks";
import Profile from "./pages/Profile";
import Motivation from "./pages/Motivation";
import Scheduler from "./pages/Scheduler";

import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <Routes>

      {/* Default page: Login */}
      <Route
        path="/"
        element={<Navigate to="/login" replace />}
      />

      {/* Public routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Dashboard */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      {/* Digital Clock */}
      <Route
        path="/clock"
        element={
          <ProtectedRoute>
            <DigitalClock />
          </ProtectedRoute>
        }
      />

      {/* Focus Timer */}
      <Route
        path="/focus-timer"
        element={
          <ProtectedRoute>
            <FocusTimer />
          </ProtectedRoute>
        }
      />

      {/* My Tasks */}
      <Route
        path="/tasks"
        element={
          <ProtectedRoute>
            <MyTasks />
          </ProtectedRoute>
        }
      />

      {/* Daily Scheduler */}
      <Route
        path="/scheduler"
        element={
          <ProtectedRoute>
            <Scheduler />
          </ProtectedRoute>
        }
      />

      {/* Profile */}
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />

      {/* Motivation */}
      <Route
        path="/motivation"
        element={
          <ProtectedRoute>
            <Motivation />
          </ProtectedRoute>
        }
      />

      {/* Unknown routes */}
      <Route
        path="*"
        element={<Navigate to="/login" replace />}
      />

    </Routes>
  );
}

export default App;
