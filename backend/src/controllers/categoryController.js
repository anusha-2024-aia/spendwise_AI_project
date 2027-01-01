import Category from "../models/Category.js";

// GET /api/categories
export async function getCategories(req, res, next) {
  try {
    const filter = { user: req.user._id };
    if (req.query.type === "income" || req.query.type === "expense") {
      filter.type = req.query.type;
    }

    const categories = await Category.find(filter).sort({ isDefault: -1, name: 1 });
    res.json({ categories });
  } catch (error) {
    next(error);
  }
}

// POST /api/categories
export async function createCategory(req, res, next) {
  try {
    const { name, type } = req.body;
    const category = await Category.create({
      user: req.user._id,
      name: name?.trim(),
      type,
      isDefault: false,
    });
    res.status(201).json({ category });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/categories/:id
export async function deleteCategory(req, res, next) {
  try {
    const deleted = await Category.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
      isDefault: false,
    });
    if (!deleted) {
      return res
        .status(404)
        .json({ message: "Custom category not found (default categories cannot be deleted)." });
    }
    res.json({ message: "Category deleted.", id: req.params.id });
  } catch (error) {
    next(error);
  }
}
