const mongoose = require('mongoose');


// Define schema for Vehicle details
const DriverSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // 'User' should match the name of the User model
        required: true
    },
    // driverImage: {
    //     type: String,
    //     required: true
    // },
    carModel: {
        type: String,
        required: true
    },
    // carNumberPlate: {
    //     type: String,
    //     required: true,
    //     unique: true,
    // },
    licenseNumber: {
        type: String,
        required: true
    },
    carInsurance: {
        type: Boolean,
        default: false
    },
    carColor: {
        type: String,
        required: true
    },
    car_front_image: {
        type: String,
        required: true
    },
    car_back_image: {
        type: String,
        required: true
    },
    licence_image:{
        type: String,
        required: true
    }, 
    student_card_image:{
        type: String,
    }, 
    idCard_back_image:{
        type: String,
        required: true
    },
    idCard_front_image:{
        type: String,
        required: true
    },
    seatCapacity: {
        type: Number,
        required: true
    },
    collegeAddress:{
        type: String,
    },
    status:{
        type: String,
        required: true
    },
    reason:{
        type: String,
    },
    conditions: {
        type: String
    }
});

const Vehicle = mongoose.model('vehicle', DriverSchema);

module.exports = Vehicle;
