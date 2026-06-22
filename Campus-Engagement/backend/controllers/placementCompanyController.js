import PlacementCompany from "../models/PlacementCompany.js";

export const createCompany = async (req, res) => {
  try {
    const company = await PlacementCompany.create({
      ...req.body,
      createdBy: req.user.id,
    });
    res.status(201).json({ success: true, message: "Company created", data: company });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Some error happened" });
  }
};

export const getCompanies = async (req, res) => {
  try {
    const companies = await PlacementCompany.find().sort({ name: 1 });
    res.status(200).json({ success: true, data: companies });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Some error happened" });
  }
};

export const updateCompany = async (req, res) => {
  try {
    const company = await PlacementCompany.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!company) return res.status(404).json({ success: false, message: "Company not found" });
    res.status(200).json({ success: true, message: "Company updated", data: company });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Some error happened" });
  }
};

export const deleteCompany = async (req, res) => {
  try {
    const company = await PlacementCompany.findByIdAndDelete(req.params.id);
    if (!company) return res.status(404).json({ success: false, message: "Company not found" });
    res.status(200).json({ success: true, message: "Company deleted" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Some error happened" });
  }
};
