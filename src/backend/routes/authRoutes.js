const express = require('express');
const router = express.Router();
const db = require('../config/db'); // Il pool di connessioni a MySQL

const UserRepository = require('../repositories/userRepository');
const AuthService = require('../services/authService');
const AuthController = require('../controllers/authController');

// 1. Iniezione delle Dipendenze (Wiring)
const userRepository = new UserRepository(db);
const authService = new AuthService(userRepository);
const authController = new AuthController(authService);

// 2. Definizione dell'endpoint
// Usiamo .bind() per assicurarci che 'this' dentro il controller rimanga l'istanza della classe
router.post('/login', authController.login.bind(authController));

module.exports = router;