const express = require("express")

const tripController = require('../../controllers/trip/tripController')

const router = express.Router()

router.post('/trip', tripController.trip);
router.put('/update-trip-status', tripController.tripStatus);

module.exports = router;