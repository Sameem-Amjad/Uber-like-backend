const express = require("express")

const adminController = require('../../controllers/admin/adminController')

const router = express.Router()

router.get('/get_all_driver', adminController.get_all_driver);
router.get('/get_driver', adminController.get_driver);
router.get('/get_all_data', adminController.get_all_data);
router.get('/get_all_rides', adminController.get_all_rides);
router.get('/get-trip', adminController.getTrip);
router.get('/get-ride', adminController.getRides);
router.get('/get-user', adminController.getUser);
router.get('/get-specific-user', adminController.getSpecificUser);

module.exports = router;
