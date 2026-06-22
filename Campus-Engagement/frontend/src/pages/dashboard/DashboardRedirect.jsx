import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import LoadingSpinner from "../../components/ui/LoadingSpinner";

const DashboardRedirect = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner fullPage />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const roleRoutes = {
    student: "/dashboard/student",
    club: "/dashboard/club",
    faculty: "/dashboard/faculty",
    placement: "/placement/companies",
    admin: "/dashboard/admin",
  };

  const target = roleRoutes[user.role] || "/dashboard/student";
  return <Navigate to={target} replace />;
};

export default DashboardRedirect;
