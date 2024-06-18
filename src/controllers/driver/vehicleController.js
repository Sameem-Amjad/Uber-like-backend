const Vehicle = require('../../models/Driver/Vehicle');
const mongoose = require('mongoose');
const Driver = require('../../models/Driver/Driver');

exports.add_vehicle = async (req, res) => {
    try {

        const {
            userId,
            carModel,
            // carNumberPlate,
            licenseNumber,
            carInsurance,
            carColor,
            seatCapacity,
            conditions,
            collegeAddress
        } = req.body;
        
        console.log(req.body)
        var car_front_image =  req.body.car_front_image
        var car_back_image =  req.body.car_back_image
        var licence_image =  req.body.licence_image
        var idCard_back_image =  req.body.idCard_back_image
        var idCard_front_image =  req.body.idCard_front_image
        var student_card_image =  req.body.student_card_image

        // // Upload the file to Cloudinary
        // if (car_front_image){
        //     car_front_image = await uploadImage.uploadImageToCloudinary(req.files.car_front_image[0].path);
        // }
        // if (car_back_image){
        //     car_back_image = await uploadImage.uploadImageToCloudinary(req.files.car_back_image[0].path);    
        // }
        // if (licence_image){
        //     licence_image = await uploadImage.uploadImageToCloudinary(req.files.licence_image[0].path); 
        // }
        // if (idCard_back_image){
        //     idCard_back_image = await uploadImage.uploadImageToCloudinary(req.files.idCard_back_image[0].path);
        // }
        // if (idCard_front_image){
        //     idCard_front_image = await uploadImage.uploadImageToCloudinary(req.files.idCard_front_image[0].path);
        // }
        // if (student_card_image){
        //     student_card_image = await uploadImage.uploadImageToCloudinary(req.files.student_card_image[0].path);
        // }

        // Find all drivers with the specified userId
        const drivers = await Vehicle.find({ userId: userId });

        if(drivers.length<5){
    
            // Additional validation
            const missingFields = [];
            if (!carModel) missingFields.push("Car Model");
            // if (!carNumberPlate) missingFields.push("Car Number Plate");
            if (!licenseNumber) missingFields.push("License Number");
            if (!carColor) missingFields.push("Car Color");
            if (!car_front_image) missingFields.push("Car Front Image");
            if (!car_back_image) missingFields.push("Car Back Image");
            if (!seatCapacity) missingFields.push("Seat Capacity");
            if (!licence_image) missingFields.push("Licence Image");
            if (!idCard_back_image) missingFields.push("Id Card Back Image");
            if (!idCard_front_image) missingFields.push("Id Card Front Image");
    
            if (missingFields.length > 0) {
                return res.status(400).json({ error: `Please provide all required fields: ${missingFields.join(", ")}` });
            }
    
            // You can add more specific validations as per your requirements
            
            // Create a new driver instance
            const newVehichle = new Vehicle({
                userId ,
                carModel,
                // carNumberPlate,
                licenseNumber,
                carInsurance,
                carColor,
                car_front_image,
                car_back_image,
                seatCapacity,
                licence_image,
                idCard_back_image,
                idCard_front_image,
                student_card_image,
                status:'Pending',
                conditions,
                collegeAddress
            });
    
            // Save the driver details to the database
            await newVehichle.save();
        }
        else{
            return res.status(400).json({ error: `Only save 5 cars at a time` });
        }
        
        

        res.status(201).json({ message: "Vehicle details Saved Successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal server error" });
    }
};

exports.select_vehicle = async (req, res) => {
    try {

        // Find all drivers with the specified userId
        const vehicle = await Vehicle.find({ _id: req.query.id });

        console.log('dddd')

        if(vehicle[0].status === 'Pending'){  
            console.log('ddd1')
            return res.status(200).json({ message: 'Vehicle Status Pending' });
        }
        else if(vehicle[0].status === 'Rejected'){
            console.log('ddd2')
            return res.status(200).json({ message: 'Vehicle Status Rejected' });
        }
        else{
            await Vehicle.findOneAndUpdate(
            { _id: req.query.id },
            { $set: { status: 'Active' } },
            { new: true } // Set { new: true } to return the updated document
            );
        }
        
        res.status(200).json({ message: "Vehicle Active Successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal server error" });
    }
};

exports.vehicle_verify = async (req, res) => {
    try {

        const {
            _id,
            status,
            reason = ''
        } = req.body;

        // Find all drivers with the specified userId
        // const drivers = await Vehicle.find({ _id: "662ca045b08c5239caa93a0c" });

         
        await Vehicle.findOneAndUpdate(
            { _id: _id },
            { $set: { status: status, reason: reason } },
            { new: true } // Set { new: true } to return the updated document
            );
            
        
        res.status(201).json({ message: "Vehicle status updated successfully" });
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal server error" });
    }
};

exports.get_vehicle = async (req, res) => {
    try {

        // Find all drivers with the specified userId
        const vehicle = await Vehicle.find({ userId: req.query.id });
        if (!vehicle){
            return res.status(400).send({ vehicle: 'No Vehicle Found' })
        }

        console.log(vehicle)
        res.status(200).json({ vehicle: vehicle });
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal server error" });
    }
};

exports.get_active_vehicle = async (req, res) => {
    try {

        // Find all drivers with the specified userId
        const vehicle = await Vehicle.findOne({ userId: req.query.id, status: 'Active' });
        if (!vehicle){
            return res.status(400).send({ vehicle: 'No Vehicle Found' })
        }

        console.log(vehicle)
        res.status(200).json({ vehicle: vehicle });
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal server error" });
    }
};

exports.get_vehicle_pending = async (req, res) => {
    try {

        const privateAndSharedActive = await Promise.all([
            Vehicle.find({ status: "Pending" })
          ]);
          
          const allRides = privateAndSharedActive.flat();
          
          const ridesWithDriver = await Promise.all(allRides.map(async (ride) => {
            const driver = await Driver.findOne({ userId: ride.userId });
            return {
              ...ride._doc, // Spread the ride's properties
              driver: driver // Add the driver data
            };
          }));

        res.status(201).json({ vehicle: ridesWithDriver });
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal server error" });
    }
};
