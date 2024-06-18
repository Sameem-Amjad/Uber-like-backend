const RidePrivate = require('../../models/Driver/privateRides');
const RideShared = require('../../models/Driver/sharedRides');
const UsersData = require('../../models/User/User');
const Vehicle = require('../../models/Driver/Vehicle');
const Driver = require('../../models/Driver/Driver');
const Trip = require('../../models/Trips/Trips');
const Ride = require("../../models/Rides/Rides");

exports.get_all_driver = async (req, res) => {
    try{
        const drivers = await UsersData.find({ status: true });

        console.log(drivers)

        // 2. Extract driver IDs (assuming they're stored in the `_id` field):
        const driverIds = drivers.map(driver => driver._id.toString()); // Array of driver IDs
        
        console.log(driverIds)

        // 3. (Optional: Error handling for empty driverIds)
        if (!driverIds.length) {
            console.log('No drivers found with "driver" property set to true');
            return; // Or handle the case as needed (e.g., throw an error)
        }

        // 4. Find all driver data using the extracted IDs (using one of the approaches below):

        // a) Mongoose `find` with `$in`:
        const allDrivers = await Driver.find({ userId: { $in: driverIds } });

        
        // const allDrivers = await Driver.aggregate([
        //   { $match: { driver: true } },
        //   { $lookup: { from: 'Driver', localField: '_id', foreignField: '_id', as: 'matchedDrivers' } }
        // ]);
        return res.send({drivers: allDrivers})
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal server error" });
    }
}

exports.get_driver = async (req, res) => {

    console.log(req.query)

    try {
        const driver = await Driver.find({ _id: req.query.id });
        // Find all drivers with the specified userId
        if (!driver){
            res.send("No Driver Found" );
        }

        const privateAndSharedCompletedCancelled = await Promise.all([
            RidePrivate.find({
              userId: req.query.id,
              status: { $in: ["completed", "cancelled"] }
            }),
            RideShared.find({
              userId: req.query.id,
              status: { $in: ["completed", "cancelled"] }
            })
          ]);
        const ridesCompletedCancelled = privateAndSharedCompletedCancelled.flat();


        
        const privateAndSharedActive = await Promise.all([
            RidePrivate.find({
              userId: req.query.id,
              status: "Active"
            }),
            RideShared.find({
              userId: req.query.id,
              status: "Active"
            })
          ]);
          const ridesActive = privateAndSharedActive.flat();
            

          // Find all drivers with the specified userId
        const vehicle = await Vehicle.find({userId: req.query.id});

          
        
        res.status(201).json({ completed: ridesCompletedCancelled, active: ridesActive, driver: driver, vehicles: vehicle });
        
    } catch (error) {
        res.status(500).json({ error: "Internal server error" });
    }
    
}

exports.get_all_data = async (req, res) => {

    try {
        // Find all drivers with the specified userId
        const private = await RidePrivate.find({});
        const shared = await RideShared.find({});
        const user = await UsersData.find({status : false});
        const driver = await UsersData.find({status : true});
        const ride = shared.length + private.length;
        res.status(201).json({ rides: ride, users: user.length, drivers: driver.length });
        
    } catch (error) {
        res.status(500).json({ error: "Internal server error" });
    }
    
}

exports.get_all_rides_separate = async (req, res) => {

    try {
        // Find all drivers with the specified userId
        const private = await RidePrivate.find({});
        const shared = await RideShared.find({});
        res.status(201).json({ privates: private, shared: shared });
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal server error" });
    }
    
}

exports.get_all_rides = async (req, res) => {
  
    
    try {
        const privateAndSharedActive = await Promise.all([
            RidePrivate.find({}),
            RideShared.find({})
          ]);
          
          const allRides = privateAndSharedActive.flat();
          
          const ridesWithDriver = await Promise.all(allRides.map(async (ride) => {
            const driver = await Driver.findOne({ userId: ride.driverId });
            return {
              ...ride._doc, // Spread the ride's properties
              driver: driver // Add the driver data
            };
          }));
          
        //   console.log(ridesWithDriver);
          if (ridesWithDriver){
            return res.status(200).send({ rides : ridesWithDriver });
          }
          return res.status(400).send({ rides: "No Data Found" });
    } catch (e) {
        return res.status(500).send({ error: e.message });
    }

}

exports.getTrip = async (req, res) => {
    const userId = req.query.userId;
    try {
        const trips = await Trip.find({ userId: userId });
        return res.send({ trips: trips });
    } catch (e) {
        return res.status(500).send({ error: e.message });
    }
}

exports.getRides = async (req, res) => {
    
    const userId = req.query.userId;
   
    try {
        const rides = await Ride.find({userId: userId });
        return res.send({ rides: rides });
    } catch (e) {
        return res.status(500).send({ error: e.message });
    }

}

exports.getUser = async (req, res) => {
    try {
        const users = await UsersData.find({});
        return res.send({ users: users });
    } catch (e) {
        return res.status(500).send({ error: e.message });
    }
}

exports.getSpecificUser = async (req, res) => {
    try {
        console.log('kkkk',req.query)
        const user = await UsersData.findOne({_id: req.query.id});
        if (!user){
            return res.status(400).send({ user: 'No user Found' })
        }
        return res.send({ user: user });
    } catch (e) {
        return res.status(500).send({ error: e.message });
    }
}