const mongoose = require('mongoose');


// Define schema for Vehicle details
const driverRidesSchema = new mongoose.Schema({
    driverId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Driver', // 'User' should match the name of the User model
        required: true
    },
    currentLocation: {
        type: Object,
        required: true
    },
    destination: {
        type: Object,
        required: true
    },
    passengerId: {
        type: Object,
    },
    availableSeats:{
        type: Number,
        required: true
    },
    radialFee: {
        type: Number,
        default: 0
    },
    cashEarn: {
        type: Number,
        default: 0
    },
    time: {
        type: String,
        required: true
    },
    route: {
        type: Object,
        required: true
    },
    
    seats_or_cash: {
        type: Object,
        required: true

    },
    tripType: {
        type: String
    },
    status:{
        type: String,
        required: true,
        default: "Active"
    },
    locationName:{
        type: Object,
        required: true
    },
    type: {
        type: String
    },
});


const driverRides = mongoose.model('driver_Ride_shared', driverRidesSchema);

module.exports = driverRides;
