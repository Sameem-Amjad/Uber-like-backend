const express = require("express")

const rideController = require('../../controllers/ride/rideController')

const router = express.Router()

router.post('/book-ride', rideController.rideBook);

module.exports = router;