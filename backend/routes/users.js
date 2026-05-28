const express = require('express');
const router = express.Router();

const {
  getUsers,
  updateUser,
  deleteUser
} = require('../controllers/userController');

const {
  authenticate,
  adminOnly
} = require('../middleware/auth');

/* GET all users */
router.get(
  '/',
  authenticate,
  adminOnly,
  getUsers
);

/* UPDATE user */
router.put(
  '/:id',
  authenticate,
  adminOnly,
  updateUser
);

/* DELETE user */
router.delete(
  '/:id',
  authenticate,
  adminOnly,
  deleteUser
);

module.exports = router;