const express = require('express');
const router = express.Router();

const monitorController = require('../controllers/monitor.controller');

router.get('/github', monitorController.obtenerEjecuciones);
router.get('/sonar', monitorController.obtenerMetricas);
router.get('/uptime', monitorController.obtenerDisponibilidad);

module.exports = router;