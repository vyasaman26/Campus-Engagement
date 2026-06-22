import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/layout/Layout";
import DashboardRedirect from "./pages/dashboard/DashboardRedirect";
import StudentDashboard from "./pages/dashboard/StudentDashboard";
import ClubDashboard from "./pages/dashboard/ClubDashboard";
import FacultyDashboard from "./pages/dashboard/FacultyDashboard";
import AdminDashboard from "./pages/dashboard/AdminDashboard";
import CompanyManagement from "./pages/placement/CompanyManagement";
import JobManagement from "./pages/placement/JobManagement";
import ApplicationManagement from "./pages/placement/ApplicationManagement";
import JobListing from "./pages/student/JobListing";
import JobDetails from "./pages/student/JobDetails";
import MyApplications from "./pages/student/MyApplications";
import StudentProfile from "./pages/student/StudentProfile";
import AdminPlacementStats from "./pages/admin/PlacementStats";
import FacultyPlacementOverview from "./pages/faculty/PlacementOverview";
import NotificationsPage from "./pages/NotificationsPage";
import ActivityFeedPage from "./pages/ActivityFeedPage";
import SettingsPage from "./pages/settings/SettingsPage";
import AuditLogsPage from "./pages/admin/AuditLogs/AuditLogsPage";
import ReportsPage from "./pages/reports/ReportsPage";
import EventsList from "./pages/events/EventsList";
import MyRegistrations from "./pages/events/MyRegistrations";
import MyEvents from "./pages/events/MyEvents";
import CreateEvent from "./pages/events/CreateEvent";
import PendingEvents from "./pages/events/PendingEvents";
import AdminEvents from "./pages/admin/events/AdminEvents";

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<DashboardRedirect />} />
          <Route path="/dashboard/student" element={<StudentDashboard />} />
          <Route path="/dashboard/club" element={<ClubDashboard />} />
          <Route path="/dashboard/faculty" element={<FacultyDashboard />} />
          <Route path="/dashboard/admin" element={<AdminDashboard />} />

          {/* Placement Officer Routes */}
          <Route element={<ProtectedRoute allowedRoles={["placement"]} />}>
            <Route path="/placement/companies" element={<CompanyManagement />} />
            <Route path="/placement/jobs" element={<JobManagement />} />
            <Route path="/placement/applications" element={<ApplicationManagement />} />
          </Route>

          {/* Student Placement Routes */}
          <Route element={<ProtectedRoute allowedRoles={["student"]} />}>
            <Route path="/jobs" element={<JobListing />} />
            <Route path="/jobs/:id" element={<JobDetails />} />
            <Route path="/my-applications" element={<MyApplications />} />
          </Route>
          <Route path="/profile" element={<StudentProfile />} />

          {/* Admin Placement Routes */}
          <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
            <Route path="/admin/placement/stats" element={<AdminPlacementStats />} />
          </Route>

          {/* Faculty Placement Routes */}
          <Route element={<ProtectedRoute allowedRoles={["faculty"]} />}>
            <Route path="/faculty/placement/stats" element={<FacultyPlacementOverview />} />
          </Route>

          {/* Event Management Routes */}
          <Route element={<ProtectedRoute allowedRoles={["student"]} />}>
            <Route path="/events" element={<EventsList />} />
            <Route path="/my-registrations" element={<MyRegistrations />} />
          </Route>
          <Route element={<ProtectedRoute allowedRoles={["club"]} />}>
            <Route path="/my-events" element={<MyEvents />} />
            <Route path="/events/create" element={<CreateEvent />} />
          </Route>
          <Route element={<ProtectedRoute allowedRoles={["faculty"]} />}>
            <Route path="/events/pending" element={<PendingEvents />} />
          </Route>
          <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
            <Route path="/admin/events" element={<AdminEvents />} />
          </Route>

          {/* Notifications & Activity */}
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/activity" element={<ActivityFeedPage />} />

          {/* Phase 4 Routes */}
          <Route path="/admin/settings" element={<SettingsPage />} />
          <Route path="/admin/audit-logs" element={<AuditLogsPage />} />
          <Route path="/reports" element={<ReportsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
