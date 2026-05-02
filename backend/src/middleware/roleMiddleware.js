const authenticate = require('./auth');

/**
 * Middleware to check if user is authenticated
 * This must be called before role-based middleware
 */
exports.requireAuth = (req, res, next) => {
  authenticate(req, res, (err) => {
    if (err) return next(err);
    next();
  });
};

/**
 * Middleware to check if user has admin role
 * Must be used after requireAuth middleware
 */
exports.requireAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({
      error: 'Access Denied',
      message: 'Admin access required. You do not have permission to access this resource.'
    });
  }
};

/**
 * Middleware to check if user is either admin or the specific user
 * Useful for routes where users can access their own data or admins can access all data
 */
exports.requireAdminOrSelf = (req, res, next) => {
  const requestedUserId = req.params.id || req.params.userId;

  if (req.user && (req.user.role === 'admin' || req.user.id === requestedUserId)) {
    next();
  } else {
    res.status(403).json({
      error: 'Access Denied',
      message: 'You do not have permission to access this resource.'
    });
  }
};

/**
 * Middleware to check if user has user role (not admin)
 * Can be used for user-specific routes
 */
exports.requireUser = (req, res, next) => {
  if (req.user && req.user.role === 'user') {
    next();
  } else {
    res.status(403).json({
      error: 'Access Denied',
      message: 'This resource is only accessible to regular users.'
    });
  }
};
