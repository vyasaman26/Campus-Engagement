import axios from "axios";
import React from "react";
import { useState } from "react";

const Register = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    try {
      e.preventDefault();
      await axios.post("http://localhost:8000/api/user/signup", formData);
      alert("User registered successfully");
      setFormData({
        name: "",
        email: "",
        password: "",
        role: "",
      });
    } catch (error) {
      console.log(error);
    }
  };
  return (
    <>
      <div className="min-h-screen flex items-center justify-center bg-blue-50 px-4">
        <div className="w-full max-w-md bg-blue-50  ">
          <h1 className="text-4xl font-bold mb-8 text-center text-blue-600">
            Register
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="relative w-full">
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder=" "
                className="peer w-full border-0 border-b-2 border-gray-300 bg-transparent py-3 text-sm text-gray-900 focus:border-blue-600 focus:outline-none focus:ring-0"
              />

              <label className="absolute left-0 top-3 text-sm text-gray-500 transition-all duration-300 peer-placeholder-shown:top-3 peer-placeholder-shown:text-sm peer-focus:-top-3 peer-focus:text-xs peer-focus:text-blue-600 peer-not-placeholder-shown:-top-3 peer-not-placeholder-shown:text-xs">
                Name
              </label>
            </div>

            <div className="relative w-full">
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder=" "
                className="peer w-full border-0 border-b-2 border-gray-300 bg-transparent py-3 text-sm text-gray-900 focus:border-blue-600 focus:outline-none focus:ring-0"
              />

              <label className="absolute left-0 top-3 text-sm text-gray-500 transition-all duration-300 peer-placeholder-shown:top-3 peer-placeholder-shown:text-sm peer-focus:-top-3 peer-focus:text-xs peer-focus:text-blue-600 peer-not-placeholder-shown:-top-3 peer-not-placeholder-shown:text-xs">
                Email
              </label>
            </div>

            <div className="relative w-full">
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder=" "
                className="peer w-full border-0 border-b-2 border-gray-300 bg-transparent py-3 text-sm text-gray-900 focus:border-blue-600 focus:outline-none focus:ring-0"
              />

              <label className="absolute left-0 top-3 text-sm text-gray-500 transition-all duration-300 peer-placeholder-shown:top-3 peer-placeholder-shown:text-sm peer-focus:-top-3 peer-focus:text-xs peer-focus:text-blue-600 peer-not-placeholder-shown:-top-3 peer-not-placeholder-shown:text-xs">
                Password
              </label>
            </div>

            <div className="w-full">
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full border-0 border-b-2 border-gray-300 bg-transparent py-3 text-sm text-gray-700 focus:border-blue-600 focus:outline-none focus:ring-0"
              >
                <option value="">Select Role</option>
                <option value="student">Student</option>
                <option value="faculty">Faculty</option>
                <option value="club">Club</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full rounded-md bg-blue-600 py-3 font-medium text-white transition hover:bg-blue-700"
            >
              Register
            </button>
          </form>
        </div>
      </div>
    </>
  );
};

export default Register;
