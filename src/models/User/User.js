const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,        
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: true,
    },
    phone: {
        type: String,
        required: true,
    },
    refferal: {
        type: String
    },
    created_at: {
        type: String,
        required: true,
    },
    status:{
        type: Boolean,
        required: true,
        default: false
    },
    rating:{
        type: String,
        default: '0'
    }
    
});
   
module.exports = mongoose.model("User", UserSchema);