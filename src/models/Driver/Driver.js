const mongoose = require("mongoose");

const DriverSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,        
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    phone: {
        type: String,
        required: true,
    },
    earn: {
        type: String,
        required: true,
        default: '0'
    },
    
    government_id:{
        type: String,
        required: true,
    },
    rating : {
        type: String
    },
    vehicleId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'vehicle', // 'vehicle' should match the name of the User model
    },
    joined_on: {
        type: String,
        required: true,
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // 'User' should match the name of the User model
        required: true
    },
    id_Card_front_image: {
        type: String
    },
    id_Card_back_image: {
        type: String
    },
    student_Card_image: {
        type: String
    },
    license_Card_image: {
        type: String
    },

    
});
   
module.exports = mongoose.model("Driver", DriverSchema);