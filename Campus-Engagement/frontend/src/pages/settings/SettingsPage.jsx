import { useState, useEffect } from "react";
import api from "../../api/axios";
import PageHeader from "../../components/ui/PageHeader";
import Button from "../../components/ui/Button";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import toast from "react-hot-toast";

const SettingsPage = () => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get("/settings");
        setSettings(data.data || {});
      } catch {
        toast.error("Failed to load settings");
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const handleChange = (section, field, value) => {
    setSettings((prev) => ({
      ...prev,
      [section]: prev[section] ? { ...prev[section], [field]: value } : value,
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put("/settings", settings);
      toast.success("Settings saved");
    } catch {
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!settings) return <div className="p-6 text-center text-gray-500">No settings found</div>;

  return (
    <div className="space-y-6">
      <PageHeader title="Platform Settings" subtitle="Configure system settings" />

      <div className="max-w-3xl space-y-6">
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-gray-900">General</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Platform Name</label>
              <input type="text" value={settings.platformName || ""} onChange={(e) => setSettings((prev) => ({ ...prev, platformName: e.target.value }))} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Contact Email</label>
              <input type="email" value={settings.contactEmail || ""} onChange={(e) => setSettings((prev) => ({ ...prev, contactEmail: e.target.value }))} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-gray-900">Notification Settings</h3>
          <div className="space-y-3">
            {["emailNotifications", "pushNotifications", "eventReminders", "placementUpdates"].map((key) => (
              <label key={key} className="flex items-center gap-3">
                <input type="checkbox" checked={settings.notifications?.[key] || false} onChange={(e) => handleChange("notifications", key, e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                <span className="text-sm text-gray-700">{key.replace(/([A-Z])/g, " $1").replace(/^./, (s) => s.toUpperCase())}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-gray-900">Placement Settings</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Minimum CGPA Requirement</label>
              <input type="number" step="0.1" min="0" max="10" value={settings.placement?.minCGPA || 0} onChange={(e) => handleChange("placement", "minCGPA", parseFloat(e.target.value))} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Max Applications Per Student</label>
              <input type="number" min="0" value={settings.placement?.maxApplicationsPerStudent || 0} onChange={(e) => handleChange("placement", "maxApplicationsPerStudent", parseInt(e.target.value))} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Default Application Deadline (days)</label>
              <input type="number" min="1" value={settings.placement?.defaultApplicationDeadlineDays || 30} onChange={(e) => handleChange("placement", "defaultApplicationDeadlineDays", parseInt(e.target.value))} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
            </div>
            <label className="flex items-center gap-3">
              <input type="checkbox" checked={settings.placement?.allowMultipleApplications !== false} onChange={(e) => handleChange("placement", "allowMultipleApplications", e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
              <span className="text-sm text-gray-700">Allow Multiple Applications</span>
            </label>
          </div>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-gray-900">Event Settings</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Default Max Participants</label>
              <input type="number" min="1" value={settings.events?.maxParticipantsDefault || 50} onChange={(e) => handleChange("events", "maxParticipantsDefault", parseInt(e.target.value))} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
            </div>
            <label className="flex items-center gap-3">
              <input type="checkbox" checked={settings.events?.requireApproval !== false} onChange={(e) => handleChange("events", "requireApproval", e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
              <span className="text-sm text-gray-700">Require Faculty Approval for Events</span>
            </label>
            <label className="flex items-center gap-3">
              <input type="checkbox" checked={settings.events?.allowStudentCancellation !== false} onChange={(e) => handleChange("events", "allowStudentCancellation", e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
              <span className="text-sm text-gray-700">Allow Students to Cancel Registration</span>
            </label>
          </div>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-gray-900">Maintenance</h3>
          <label className="flex items-center gap-3">
            <input type="checkbox" checked={settings.maintenance?.maintenanceMode || false} onChange={(e) => handleChange("maintenance", "maintenanceMode", e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
            <span className="text-sm text-gray-700">Maintenance Mode</span>
          </label>
          {settings.maintenance?.maintenanceMode && (
            <div className="mt-3">
              <label className="block text-sm font-medium text-gray-700">Maintenance Message</label>
              <textarea value={settings.maintenance?.maintenanceMessage || ""} onChange={(e) => handleChange("maintenance", "maintenanceMessage", e.target.value)} rows={3} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
            </div>
          )}
        </div>

        <div className="flex justify-end">
          <Button onClick={handleSave} loading={saving} size="lg">Save All Settings</Button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
