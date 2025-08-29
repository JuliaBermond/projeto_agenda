export const paginate = (model) => {
  return async (req, res, next) => {
    const page = parseInt(req.query.page) || 1;
    const limit = 5;
    const skip = (page - 1) * limit;

    try {
      const [results, total] = await Promise.all([
        model.find({ owner: req.user._id }).skip(skip).limit(limit),
        model.countDocuments({ owner: req.user._id })
      ]);

      res.paginatedResults = {
        results,
        currentPage: page,
        totalPages: Math.ceil(total / limit)
      };

      next();
    } catch (err) {
      next(err);
    }
  };
};
