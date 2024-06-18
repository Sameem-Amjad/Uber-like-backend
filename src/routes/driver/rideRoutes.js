const express = require("express")

const rideController = require('../../controllers/driver/driverRideController')

const router = express.Router()

router.post('/private_driver_ride', rideController.private_driver_ride);
router.get('/get_my_active_rides', rideController.get_my_active_rides);
router.get('/get_all_active_rides', rideController.get_all_active_rides);
router.post('/shared_driver_ride', rideController.shared_driver_ride);
router.put('/accept_private_driver_ride', rideController.accept_private_driver_ride);
router.put('/accept_private_user_ride', rideController.accept_private_user_ride);
router.put('/accept_shared_driver_ride', rideController.accept_private_driver_ride);
router.put('/complete_private_driver_ride', rideController.complete_private_driver_ride);
router.put('/complete_shared_driver_ride', rideController.complete_shared_driver_ride);
router.put('/user_bid_private_ride', rideController.user_bid_private_ride);
router.put('/driver_bid_private_ride', rideController.driver_bid_private_ride); 
router.put('/delete_bider_private_ride', rideController.delete_bider_private_ride); 
router.put('/cancel_user_private_ride', rideController.cancel_user_private_ride); 
router.put('/user_raiseFare_private_ride', rideController.user_raiseFare_private_ride); 
router.get('/get_user_rides', rideController.get_user_rides);  // Pending  get_my_completed_rides
router.get('/get_my_completed_rides', rideController.get_my_completed_rides);
router.get('/get_my_accepted_rides', rideController.get_my_accepted_rides);
router.get('/get_suggested_shared_rides', rideController.get_suggested_shared_rides);
router.get('/get_bid_private_ride', rideController.get_bid_private_ride);
router.post('/create_user_ride', rideController.create_user_ride);

module.exports = router;