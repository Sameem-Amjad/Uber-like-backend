const mongoose = require("mongoose");

const RideSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    driverId: {
        type: Object,
        ref: 'Driver', // 'User' should match the name of the User model
    },
    locationName:{
        type: Object,
        required: true
    },
    currentLocation: {
        type: Object,
        required: true,        
    },
    destination: {
        type: Object,
        required: true,
    },
    status: {
        type: String,
        required: true,
        default: 'Active'
    },
    userBid: {
        type: Object
    },
    ride: {
        type: String,
    },
    time: {
        type: String,
        required: true,
    },
    seats: {
        type: Number,
        required: true
    },
    type: {
        type: String,
        required: true,
    },
    tripType: {
        type: String,
    },
    description: {
        type: String
    },
    cash: {
        type: Number,
        required: true
    },
    stopOvers:{
        type: Object,
    },
    rating : {
        type: String
    },

    
});
   
module.exports = mongoose.model("Ride", RideSchema);