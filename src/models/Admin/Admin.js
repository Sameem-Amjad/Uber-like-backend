const mongoose = require("mongoose");

const AdminSchema = new mongoose.Schema({
    adminId:{
        type: mongoose.Schema.Types.ObjectId,
        default: 'thisidisforadminandappisridesharingapp005'
    },
    companyEarning:{
        type: Number,
        required: true,
        default: 0
    },
    totalEarning:{
        type: Number,
    }
    
});
   
module.exports = mongoose.model("Admin", AdminSchema);