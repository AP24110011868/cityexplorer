const validateRequiredFields = (fields) => (req, res, next) => {
  const missingField = fields.find((field) => {
    const value = req.body[field];
    return value === undefined || value === null || String(value).trim() === "";
  });

  if (missingField) {
    return res.status(400).json({ message: `${missingField} is required` });
  }

  next();
};

const validateReviewInput = (req, res, next) => {
  const { rating, comment } = req.body;

  if (!rating || Number(rating) < 1 || Number(rating) > 5) {
    return res.status(400).json({ message: "rating must be between 1 and 5" });
  }

  if (!comment || !String(comment).trim()) {
    return res.status(400).json({ message: "comment is required" });
  }

  next();
};

module.exports = {
  validateRequiredFields,
  validateReviewInput
};
