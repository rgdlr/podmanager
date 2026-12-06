const express = require('express');
const systemRoutes = require('./system.route');
const eventsRoutes = require('./events.route');
const containersRoutes = require('./containers.route');
const podsRoutes = require('./pods.route');
const imagesRoutes = require('./images.route');
const volumesRoutes = require('./volumes.route');
const networksRoutes = require('./networks.route');

const router = express.Router();

router.use('/system', systemRoutes);
router.use('/events', eventsRoutes);
router.use('/containers', containersRoutes);
router.use('/pods', podsRoutes);
router.use('/images', imagesRoutes);
router.use('/volumes', volumesRoutes);
router.use('/networks', networksRoutes);

module.exports = router;
