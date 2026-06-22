import { useState, useEffect } from "react";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import Button from "../../components/ui/Button";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import PageHeader from "../../components/ui/PageHeader";
import toast from "react-hot-toast";

const BRANCHES = ["CSE", "ECE", "EEE", "ME", "CE", "IT", "other"];

const INITIAL_STATE = {
  branch: "",
  department: "",
  phone: "",
  cgpa: "",
  graduationYear: "",
  skills: "",
  resumeUrl: "",
  profilePicture: "",
};

const StudentProfile = () => {
  const { user, checkAuth } = useAuth();
  const [form, setForm] = useState(INITIAL_STATE);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [uploadingResume, setUploadingResume] = useState(false);
  const [uploadingPicture, setUploadingPicture] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await api.get("/profile");
        const profile = data.user || data.data || data;
        setForm({
          branch: profile.branch || "",
          department: profile.department || "",
          phone: profile.phone || "",
          cgpa: profile.cgpa ?? "",
          graduationYear: profile.graduationYear ?? "",
          skills: Array.isArray(profile.skills)
            ? profile.skills.join(", ")
            : profile.skills || "",
          resumeUrl: profile.resumeUrl || "",
          profilePicture: profile.profilePicture || "",
        });
      } catch {
        toast.error("Failed to load profile");
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const validate = () => {
    const errs = {};
    if (form.cgpa !== "" && (isNaN(form.cgpa) || form.cgpa < 0 || form.cgpa > 10)) {
      errs.cgpa = "CGPA must be between 0 and 10";
    }
    if (form.graduationYear && (form.graduationYear < 2025 || form.graduationYear > 2028)) {
      errs.graduationYear = "Graduation year must be between 2025 and 2028";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);

    const payload = {
      ...form,
      cgpa: form.cgpa === "" ? undefined : parseFloat(form.cgpa),
      graduationYear: form.graduationYear === "" ? undefined : parseInt(form.graduationYear, 10),
      skills: form.skills ? form.skills.split(",").map((s) => s.trim()).filter(Boolean) : [],
    };

    try {
      await api.put("/profile", payload);
      toast.success("Profile updated");
      checkAuth();
    } catch {
    } finally {
      setSaving(false);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingResume(true);
    try {
      const formData = new FormData();
      formData.append("resume", file);
      const { data: res } = await api.post("/uploads/resume", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setForm((prev) => ({ ...prev, resumeUrl: res.data?.resumeUrl || "" }));
      toast.success("Resume uploaded");
    } catch {
    } finally {
      setUploadingResume(false);
    }
  };

  const handleResumeDelete = async () => {
    try {
      await api.delete("/uploads/resume");
      setForm((prev) => ({ ...prev, resumeUrl: "" }));
      toast.success("Resume deleted");
    } catch {
    }
  };

  const handlePictureUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPicture(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const { data: res } = await api.post("/uploads/profile-picture", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setForm((prev) => ({ ...prev, profilePicture: res.data?.profilePicture || "" }));
      toast.success("Profile picture updated");
      checkAuth();
    } catch {
    } finally {
      setUploadingPicture(false);
    }
  };

  const handlePictureRemove = async () => {
    try {
      await api.delete("/uploads/profile-picture");
      setForm((prev) => ({ ...prev, profilePicture: "" }));
      toast.success("Profile picture removed");
      checkAuth();
    } catch {
    }
  };

  const removeSkill = (skill) => {
    const current = form.skills ? form.skills.split(",").map((s) => s.trim()).filter(Boolean) : [];
    const updated = current.filter((s) => s !== skill);
    setForm((prev) => ({ ...prev, skills: updated.join(", ") }));
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <PageHeader title="My Profile" subtitle="Update your profile for placement" />

      <div className="max-w-2xl space-y-6 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col items-center gap-4 sm:flex-row">
          <div className="relative h-24 w-24 overflow-hidden rounded-full bg-gray-200">
            {form.profilePicture ? (
              <img src={form.profilePicture} alt="Profile" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-3xl font-bold text-gray-400">
                {user?.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <label className="cursor-pointer">
              <span className="inline-flex items-center rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700">
                {uploadingPicture ? "Uploading..." : "Upload Picture"}
              </span>
              <input type="file" accept="image/*" className="hidden" onChange={handlePictureUpload} disabled={uploadingPicture} />
            </label>
            {form.profilePicture && (
              <Button variant="danger" size="sm" onClick={handlePictureRemove}>
                Remove Picture
              </Button>
            )}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="max-w-2xl space-y-6 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-gray-700">Name</label>
            <input type="text" value={user?.name || ""} disabled className="mt-1 block w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-sm text-gray-500" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input type="email" value={user?.email || ""} disabled className="mt-1 block w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-sm text-gray-500" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Branch</label>
            <select name="branch" value={form.branch} onChange={handleChange} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500">
              <option value="">Select Branch</option>
              {BRANCHES.map((b) => (<option key={b} value={b}>{b}</option>))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Department</label>
            <input type="text" name="department" value={form.department} onChange={handleChange} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Phone</label>
            <input type="text" name="phone" value={form.phone} onChange={handleChange} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">CGPA</label>
            <input type="number" name="cgpa" value={form.cgpa} onChange={handleChange} step="0.1" max="10" className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
            {errors.cgpa && <p className="mt-1 text-xs text-red-500">{errors.cgpa}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Graduation Year</label>
            <input type="number" name="graduationYear" value={form.graduationYear} onChange={handleChange} min="2025" max="2028" className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
            {errors.graduationYear && <p className="mt-1 text-xs text-red-500">{errors.graduationYear}</p>}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Resume</label>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <label className="cursor-pointer">
              <span className="inline-flex items-center rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700">
                {uploadingResume ? "Uploading..." : "Upload Resume"}
              </span>
              <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={handleResumeUpload} disabled={uploadingResume} />
            </label>
            {form.resumeUrl && (
              <>
                <a href={form.resumeUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline">View Resume</a>
                <Button variant="danger" size="sm" onClick={handleResumeDelete}>Delete</Button>
              </>
            )}
          </div>
          <p className="mt-1 text-xs text-gray-500">Supported: PDF, DOC, DOCX (max 5MB)</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Skills</label>
          <input type="text" name="skills" value={form.skills} onChange={handleChange} placeholder="e.g. Java, Python, React" className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
          {form.skills && (
            <div className="mt-2 flex flex-wrap gap-2">
              {form.skills.split(",").map((s) => s.trim()).filter(Boolean).map((skill) => (
                <span key={skill} className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-800">
                  {skill}
                  <button type="button" onClick={() => removeSkill(skill)} className="ml-0.5 text-blue-600 hover:text-blue-800">&times;</button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end pt-2">
          <Button type="submit" loading={saving} size="lg">Save Changes</Button>
        </div>
      </form>
    </div>
  );
};

export default StudentProfile;
