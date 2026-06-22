import { useState, useEffect } from "react";
import api from "../../api/axios";
import PageHeader from "../../components/ui/PageHeader";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import FormField from "../../components/ui/FormField";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import EmptyState from "../../components/ui/EmptyState";
import toast from "react-hot-toast";

const CompanyManagement = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editCompany, setEditCompany] = useState(null);
  const [form, setForm] = useState({
    name: "", industry: "", website: "", description: "",
    location: "", contactEmail: "", contactPhone: "", status: "active",
  });

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/placement/companies");
      setCompanies(data.data || []);
    } catch { } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCompanies(); }, []);

  const openCreate = () => {
    setEditCompany(null);
    setForm({ name: "", industry: "", website: "", description: "", location: "", contactEmail: "", contactPhone: "", status: "active" });
    setModalOpen(true);
  };

  const openEdit = (company) => {
    setEditCompany(company);
    setForm({
      name: company.name || "",
      industry: company.industry || "",
      website: company.website || "",
      description: company.description || "",
      location: company.location || "",
      contactEmail: company.contactEmail || "",
      contactPhone: company.contactPhone || "",
      status: company.status || "active",
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editCompany) {
        await api.put(`/placement/companies/${editCompany._id}`, form);
        toast.success("Company updated");
      } else {
        await api.post("/placement/companies", form);
        toast.success("Company created");
      }
      setModalOpen(false);
      fetchCompanies();
    } catch { }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this company?")) return;
    try {
      await api.delete(`/placement/companies/${id}`);
      toast.success("Company deleted");
      fetchCompanies();
    } catch { }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Companies"
        subtitle="Manage placement companies"
        actions={<Button onClick={openCreate}>+ Add Company</Button>}
      />

      {companies.length === 0 ? (
        <EmptyState title="No companies yet" description="Add your first company to get started" />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {companies.map((c) => (
            <div key={c._id} className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{c.name}</h3>
                  {c.industry && <p className="text-sm text-gray-500">{c.industry}</p>}
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${c.status === "active" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                  {c.status}
                </span>
              </div>
              {c.description && <p className="mt-2 text-sm text-gray-600 line-clamp-2">{c.description}</p>}
              {c.location && <p className="mt-2 text-sm text-gray-500">{c.location}</p>}
              <div className="mt-4 flex gap-2">
                <Button variant="outline" size="sm" onClick={() => openEdit(c)}>Edit</Button>
                <Button variant="danger" size="sm" onClick={() => handleDelete(c._id)}>Delete</Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editCompany ? "Edit Company" : "Add Company"} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Company Name" required>
            <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none" />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Industry">
              <input type="text" value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none" />
            </FormField>
            <FormField label="Location">
              <input type="text" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none" />
            </FormField>
          </div>
          <FormField label="Website">
            <input type="url" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none" />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Contact Email">
              <input type="email" value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none" />
            </FormField>
            <FormField label="Contact Phone">
              <input type="text" value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none" />
            </FormField>
          </div>
          <FormField label="Description">
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none" />
          </FormField>
          <FormField label="Status">
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none">
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </FormField>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">{editCompany ? "Update" : "Create"}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default CompanyManagement;
