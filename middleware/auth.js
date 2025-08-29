import jwt from 'jsonwebtoken';
import { User } from '../models/user.js';

export const auth = async (req, res, next) => {
  try {
    const token = req.cookies.token;
    if (!token) return res.redirect('/');

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findOne({ _id: decoded._id });

    if (!user) {
      res.locals.isAuthenticated = false;
      return res.redirect('/');
    }

    req.user = user;
    req.token = token;

    res.locals.user = user;
    res.locals.isAuthenticated = true;
    next();
  } catch (err) {
    res.locals.isAuthenticated = false;
    res.locals.user = null;
    res.clearCookie('token');
    res.redirect('/');
  }
};
