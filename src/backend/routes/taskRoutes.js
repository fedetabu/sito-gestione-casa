const express = require('express');
const router = express.Router();
const db = require('../config/db');

const TaskRepository = require('../repositories/taskRepository');
const TaskService = require('../services/taskService');
const TaskController = require('../controllers/taskController');

// Ipotetico middleware per verificare il login dell'utente 
// (assicura che req.user sia presente per le rotte protette)
const authMiddleware = require('../middlewares/authMiddleware');

const taskRepository = new TaskRepository(db);
const taskService = new TaskService(taskRepository);
const taskController = new TaskController(taskService);

// Rotta per completare un task (protetta da login)
router.post('/:id/complete', authMiddleware, taskController.completeTask.bind(taskController));

module.exports = router;