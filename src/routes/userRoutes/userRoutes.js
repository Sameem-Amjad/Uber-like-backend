const express = require("express")
const multer = require('multer');

const userController = require('../../controllers/user/userController')
// Multer configuration
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'add_driver/'); // Specify the upload directory
    },
    filename: function (req, file, cb) {
        // Use original filename for uploaded file
        cb(null, file.originalname);
    },
});

const upload = multer({ storage: storage });

const router = express.Router()

router.post('/signup', userController.signup);
router.post('/login', userController.login);
router.post('/verify-otp', userController.otpVerification);
router.post('/send-otp-email', userController.otpSendEmail);


router.post('/add_driver',upload.fields([
    { name: 'id_Card_front_image', maxCount: 1 },
    { name: 'id_Card_back_image', maxCount: 1 },
    { name: 'student_Card_image', maxCount: 1 },
    { name: 'license_Card_image', maxCount: 1 }
]), userController.add_driver);

module.exports = router;