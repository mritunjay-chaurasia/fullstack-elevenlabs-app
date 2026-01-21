const express = require('express');
const usersRouter = express.Router();
const {
  createUser,
  listUsers,
  getUser,
  updateUser,
  softDeleteUser,
} = require('../controllers/user.controller');


// POST /api/users
usersRouter.post('/', createUser);
// GET /api/users
usersRouter.get('/', listUsers);
// GET /api/users/:id
usersRouter.get('/:id', getUser);
// PUT /api/users/:id
usersRouter.put('/:id', updateUser);
// DELETE /api/users/:id (soft delete by spec)
usersRouter.delete('/:id', softDeleteUser);

module.exports = usersRouter;

