const mongoose = require("mongoose");

const TripSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    rideId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Ride',
        required: true
    },
    tripStatus: {
        type: String,
        required: true,        
    },
  
});
   
module.exports = mongoose.model("Trip", TripSchema);