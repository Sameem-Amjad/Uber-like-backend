const mongoose = require('mongoose');


// Define schema for Vehicle details
const driverRidesSchema = new mongoose.Schema({
    driverId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Driver', // 'User' should match the name of the User model
        required: true
    },
    passengerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // 'User' should match the name of the User model
    },
    locationName:{
        type: Object,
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
    radialFee: {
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
    userBid: {
        type: Object
    },
    seats: {
        type: Number,
        required: true
    },
    cash: {
        type: Number,
        required: true
    },
    tripType: {
        type: String
    },
    type: {
        type: String
    },
    status:{
        type: String,
        required: true,
        default: "Active"
    }
});


const driverRides = mongoose.model('driver_Ride_Private', driverRidesSchema);

module.exports = driverRides;
