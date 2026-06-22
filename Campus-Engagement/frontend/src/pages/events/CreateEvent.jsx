import { useState } from "react";
import api from "../../api/axios";
import Button from "../../components/ui/Button";
import FormField from "../../components/ui/FormField";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const CATEGORIES = ["technical", "cultural", "sports", "workshop", "placement", "other"];

const CreateEvent = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    description: "",
    venue: "",
    date: "",
    time: "",
    maxParticipants: "",
    category: "other",
    bannerImage: "",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const errs = {};
    if (!form.title || form.title.length < 5) errs.title = "Title must be at least 5 characters";
    if (form.title.length > 100) errs.title = "Title must be at most 100 characters";
    if (!form.description || form.description.length < 20) errs.description = "Description must be at least 20 characters";
    if (!form.venue) errs.venue = "Venue is required";
    if (!form.date) errs.date = "Date is required";
    else {
      const d = new Date(form.date);
      if (d <= new Date()) errs.date = "Date must be in the future";
    }
    if (!form.time) errs.time = "Time is required";
    if (!form.maxParticipants || parseInt(form.maxParticipants) < 1) errs.maxParticipants = "Must be at least 1";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await api.post("/events", {
        ...form,
        maxParticipants: parseInt(form.maxParticipants),
      });
      toast.success("Event created! Pending approval.");
      navigate("/my-events");
    } catch {
      toast.error("Failed to create event");
    } finally {
      setSubmitting(false);
    }
  };

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Create Event</h1>
        <p className="mt-1 text-sm text-gray-500">Fill in the details for your new event</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <FormField label="Event Title" required error={errors.title}>
          <input
            value={form.title}
            onChange={set("title")}
            placeholder="Enter event title"
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </FormField>

        <FormField label="Description" required error={errors.description}>
          <textarea
            value={form.description}
            onChange={set("description")}
            rows={4}
            placeholder="Describe your event (at least 20 characters)"
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Venue" required error={errors.venue}>
            <input
              value={form.venue}
              onChange={set("venue")}
              placeholder="Event location"
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </FormField>

          <FormField label="Category" error={errors.category}>
            <select
              value={form.category}
              onChange={set("category")}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
              ))}
            </select>
          </FormField>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <FormField label="Date" required error={errors.date}>
            <input
              type="date"
              value={form.date}
              onChange={set("date")}
              min={today}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </FormField>

          <FormField label="Time" required error={errors.time}>
            <input
              type="time"
              value={form.time}
              onChange={set("time")}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </FormField>

          <FormField label="Max Participants" required error={errors.maxParticipants}>
            <input
              type="number"
              min="1"
              value={form.maxParticipants}
              onChange={set("maxParticipants")}
              placeholder="e.g. 100"
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </FormField>
        </div>

        <FormField label="Banner Image URL (optional)">
          <input
            value={form.bannerImage}
            onChange={set("bannerImage")}
            placeholder="https://example.com/image.jpg"
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </FormField>

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={() => navigate("/my-events")}>Cancel</Button>
          <Button type="submit" loading={submitting}>Create Event</Button>
        </div>
      </form>
    </div>
  );
};

export default CreateEvent;
