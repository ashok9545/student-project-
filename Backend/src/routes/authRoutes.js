const express = require('express');

const User = require('../models/User');
const { isValidEmail, requireFields } = require('../middleware/validate');
const { createToken } = require('../utils/tokens');

const router = express.Router();

const allowedRoles = ['admin', 'trainer', 'student'];

const userResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  instituteId: user.instituteId,
  skills: user.skills,
  bio: user.bio,
  avatarColor: user.avatarColor
});

router.post('/register', requireFields('name', 'email', 'password', 'role'), async (req, res, next) => {
  try {
    const { name, email, password, role, phone, instituteId, skills = [], bio } = req.body;

    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Enter a valid email address' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({ message: 'Role must be admin, trainer, or student' });
    }

    const exists = await User.findOne({ email });

    if (exists) {
      return res.status(409).json({ message: 'An account already exists with this email' });
    }

    const normalizedSkills = Array.isArray(skills)
      ? skills
      : String(skills)
          .split(',')
          .map((skill) => skill.trim())
          .filter(Boolean);

    const user = await User.create({
      name,
      email,
      password,
      role,
      phone,
      instituteId,
      skills: normalizedSkills,
      bio
    });

    res.status(201).json({
      token: createToken(user._id),
      user: userResponse(user)
    });
  } catch (error) {
    next(error);
  }
});

router.post('/login', requireFields('email', 'password'), async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({
      token: createToken(user._id),
      user: userResponse(user)
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
