import axios from "axios";
import React, { useState } from "react";

const Login = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    try {
      e.preventDefault();
      await axios.post("http://localhost:8000/api/user/signin", formData, {
        withCredentials: true,
      });
      alert("login successfull");
      setFormData({
        email: "",
        password: "",
      });
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-blue-50 px-4">
      <div className="w-full max-w-md bg-blue-50  ">
        <h1 className="text-4xl font-bold mb-8 text-center text-blue-600">
          Login
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6">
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
          <button
            type="submit"
            className="w-full rounded-md bg-blue-600 py-3 font-medium text-white transition hover:bg-blue-700"
          >
            Login
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
