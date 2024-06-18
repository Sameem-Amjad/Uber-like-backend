const express = require("express")

const driverController = require('../../controllers/driver/vehicleController')
const multer = require('multer');
// Multer configuration
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'add_vehicle/'); // Specify the upload directory
    },
    filename: function (req, file, cb) {
        // Use original filename for uploaded file
        cb(null, file.originalname);
    },
});

const upload = multer({ storage: storage });

const router = express.Router()

router.post('/add_vehicle',upload.fields([
    { name: 'car_front_image', maxCount: 1 },
    { name: 'car_back_image', maxCount: 1 },
    { name: 'licence_image', maxCount: 1 },
    { name: 'idCard_back_image', maxCount: 1 },
    { name: 'idCard_front_image', maxCount: 1 },
    { name: 'student_card_image', maxCount: 1 }
]), driverController.add_vehicle);
router.put('/select_vehicle', driverController.select_vehicle);
router.put('/verify_vehicle', driverController.vehicle_verify);
router.get('/get_vehicle', driverController.get_vehicle);
router.get('/get_vehicle_pending', driverController.get_vehicle_pending);
router.get('/get_active_vehicle', driverController.get_active_vehicle);


module.exports = router;
