const RidePrivate = require('../../models/Driver/privateRides');
const RideShared = require('../../models/Driver/sharedRides');
const UserSchema = require('../../models/User/User')
const DriverSchema = require('../../models/Driver/Driver')
const { Client } = require('@googlemaps/google-maps-services-js');
const Rides = require('../../models/Rides/Rides');
const Vehicle = require('../../models/Driver/Vehicle');
const moment = require('moment');

// Custom validator function to check length of sub-arrays within main array
function validateArrayLengths(arrays) {
    if (!Array.isArray(arrays) || arrays.length === 0) {
      return false; // Invalid input or empty array
    }
  
    const firstLength = arrays[0].length;
  
    for (let i = 1; i < arrays.length; i++) {
        console.log()
      if (!Array.isArray(arrays[i]) || arrays[i].length !== firstLength) {
        return false; // Array lengths do not match
      }
    }
  
    return true; // All array lengths match
}
// Initialize Google Maps client with your API key
const googleMapsClient = new Client({key: process.env.GOOGLE_MAPS_API_KEY});

async function getDistanceAndDuration(origin, destination) {
    try {
        // Make a request to the Google Maps Distance Matrix API
        const response = await googleMapsClient.distancematrix({
            params: {
                origins: [origin],
                destinations: [destination],
                key: process.env.GOOGLE_MAPS_API_KEY,
                travelMode: 'DRIVING',
            }
        });


        // Parse the response to extract distance and duration
        const { distance, duration } = response.data.rows[0].elements[0];
        console.log(`Distance: ${response.data[0]}`);
        // Log the distance and duration
        console.log(`Distance: ${distance}`);
        console.log(`Duration: ${duration}`);

        // Return distance and duration data
        return { distance: distance.text, duration: duration.text };
    } catch (error) {
        console.error('Error calculating distance and duration:', error);
        throw error;
    }
}  
 
exports.private_driver_ride = async (req, res) => {
    const {currentLocation, destination, time, cash, tripType, seats, description, driverId, radialFee, route, locationName, type} = req.body

    console.log(req.body)
    if (!currentLocation || !destination || !cash || !tripType || !time || !seats || !route){
        return res.status(400).send({message: 'Some Fields are not Selected'})
    }
    else{
 
        const newRide = RidePrivate({
            type: type,
            locationName: locationName,
            driverId: driverId,
            currentLocation: currentLocation,
            destination: destination,
            route: route,
            time: time,
            cash: cash,
            tripType: tripType,
            seats: seats,
            description: description,
            radialFee: radialFee,

        })

        newRide.save()

        return res.status(200).send({message: "Ride Saved Successfully"})

    }
    
    
}

exports.shared_driver_ride = async (req, res) => {

    const {currentLocation, destination, time, tripType, seats_or_cash, description, driverId, radialFee, route, locationName, type, seats} = req.body

    try {
        if (!currentLocation || !destination || !tripType || !time || !seats_or_cash || !route){
            return res.status(400).send({message: 'Some Fields are not Selected'})
        }
        else{
            const newRide = RideShared({
                driverId: driverId,
                locationName: locationName,
                type: type,
                currentLocation: currentLocation,
                destination: destination,
                route: route,
                time: time,
                tripType: tripType,
                seats_or_cash: seats_or_cash,
                description: description,
                radialFee: radialFee,
                availableSeats: seats
            })
    
            newRide.save()
    
            return res.status(200).send({message: "Ride Saved Successfully"})
        }
    }
    catch{
        return res.status(400).send({message: 'Internal Error'})
    }
    
}

exports.accept_private_driver_ride = async (req, res) => {
    const {rideId, passengerId} = req.body

    await RidePrivate.findOneAndUpdate(
        { _id: rideId },
        { $set: { status: "Accepted", passengerId: passengerId } },
        { new: true } // Set { new: true } to return the updated document
        );

        return res.send({message: "Ride Saved Successfully"})   
}

exports.accept_private_user_ride = async (req, res) => {
    const {rideId, driverId} = req.body

    await Rides.findOneAndUpdate(
        { _id: rideId },
        { $set: { status: "Accepted", driverId: driverId } },
        { new: true } // Set { new: true } to return the updated document
        );

        return res.send({message: "Ride Accepted Successfully"})   
}

exports.accept_shared_driver_ride = async (req, res) => {
    const {_id, passengerId, seats, pickUp, destination} = req.body

    // Use findOne to search by _id and project only the passengerId field
    var results = await RideShared.findOne({ _id }, { passengerId: 1, availableSeats: 1, seats_or_cash: 1, _id: 0 });
    var { availableSeats, seats_or_cash } = results;
    var passengers = results.passengerId;
    var cash = 0;

    if (availableSeats !==0){
        
        // Check for seats
        if (availableSeats - seats > 0){
            availableSeats = availableSeats - seats;
        
            // add passenger
            if (!passengers){
                passengers = [passengerId]
            }
            else{
                passengers.push(passengerId)
            }

            for (let i = 0; i < seats; i++) {
                for (let i = 0; i < seats_or_cash.length; i++) {
                    if(seats_or_cash[i].pickUp === pickUp && seats_or_cash[i].destination === destination){
                        cash = cash + seats_or_cash[i].price;
                    }
                }
            }
        }
        else{
            return res.send({message: "Seats not available"})
        }
    }
    else{
        return res.send({message: "Seats not available"})
    }
    

    await RideShared.findOneAndUpdate(
        { _id },
        { $set: { status: "Accepted", passengerId: passengers, availableSeats, cashEarn: cash } },
        { new: true } // Set { new: true } to return the updated document
    );

    return res.send({message: "Ride Saved Successfully"})
    
}

exports.complete_private_driver_ride = async (req, res) => {

    const {rideId, passengerId, cash, rating, review} = req.body

    await RidePrivate.findOneAndUpdate(
        { _id: rideId },
        { $set: { status: "Completed", cash: cash } },
        { new: true } // Set { new: true } to return the updated document
        );
    
    await UserSchema.findOneAndUpdate(
        { _id: passengerId },
        { $set: { rating: rating, cash: cash, review: review } },
        { new: true } // Set { new: true } to return the updated document
        );

        return res.send({message: "Ride Saved Successfully"})
    
}

exports.complete_shared_driver_ride = async (req, res) => {
    const {rideId, passengerId, seats, pickUp, destination} = req.body

    // Use findOne to search by _id and project only the passengerId field
    var results = await RideShared.findOne({ _id: rideId }, { passengerId: 1, availableSeats: 1, seats_or_cash: 1, _id: 0 });
    var { availableSeats, seats_or_cash } = results;
    var passengers = results.passengerId;
    var cash = 0;

    if (availableSeats !==0){
        
        // Check for seats
        if (availableSeats - seats > 0){
            availableSeats = availableSeats - seats;
        
            // add passenger
            if (!passengers){
                passengers = [passengerId]
            }
            else{
                passengers.push(passengerId)
            }

            for (let i = 0; i < seats; i++) {
                for (let i = 0; i < seats_or_cash.length; i++) {
                    if(seats_or_cash[i].pickUp === pickUp && seats_or_cash[i].destination === destination){
                        cash = cash + seats_or_cash[i].price;
                    }
                }
            }
        }
        else{
            return res.send({message: "Seats not available"})
        }
    }
    else{
        return res.send({message: "Seats not available"})
    }
    

    await RideShared.findOneAndUpdate(
        { _id: rideId },
        { $set: { status: "Accepted", passengerId: passengers, availableSeats, cashEarn: cash } },
        { new: true } // Set { new: true } to return the updated document
    );

    return res.send({message: "Ride Saved Successfully"})
    
}

exports.user_bid_private_ride = async (req, res) => {

    try {

        const {_id, destination, origin, price, rideId} = req.body
        const private = await RidePrivate.find({_id: rideId});
        
        const user = await UserSchema.find({_id});
        getDistanceAndDuration(origin, destination)
        .then(async (result)  => {

            // console.log('Distance and Duration:', result);
            const { distance, duration} = result;
            var userBid;
            if (!private.userBid){
                userBid = [{ distance, duration, price, user }]
            }
            else{
                userBid.push({ distance, duration, price, user })
            }
            await RidePrivate.findOneAndUpdate(
                { _id: rideId },
                { $set: { userBid: userBid} },
                { new: true } // Set { new: true } to return the updated document
            );
        })
        .catch((error) => {
            console.error('Error:', error);
        });
        // Find all drivers with the specified userId
        
        
        res.status(201).json({ message: 'Bid Added' });
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal server error" });
    }
    
}

exports.driver_bid_private_ride = async (req, res) => {

    try {
        const {_id, location, price, rideId} = req.body
        const private = await Rides.find({_id: rideId});
        const driver = await DriverSchema.findOne({userId:_id});
        const vehicle = await Vehicle.findOne({userId: _id, status:'Active'});
        console.log( driver)

        if (vehicle){
            var userBid;
            if (!private.userBid){
                userBid = [{ id: _id, location, price, name: driver.name, carModel: vehicle.carModel }]
            }
            else{
                userBid.push({id: driver._id, location, price, name: driver.name, carModel: vehicle.carModel })
            }
            await Rides.findOneAndUpdate(
                { _id: rideId },
                { $set: { userBid: userBid} },
                { new: true } // Set { new: true } to return the updated document
            );
            res.status(200).send({ message: 'Bid Added' });
        }
        else{
            res.status(400).json({ message: 'No Vehcle Added' });
        }
        
      
        
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal server error" });
    }
    
}

exports.delete_bider_private_ride = async (req, res) => {

    try {
        const {id, userId} = req.body
        console.log('req.body',req.body)
        const private = await Rides.findOne({userId: userId, status:'Active'});
        const filterById = (id, array) => {
            return array.filter(item => item.id !== id);
        };
        
        // Usage
        const filteredDrivers = filterById(id, private.userBid);
       
        await Rides.findOneAndUpdate(
            { userId: userId, status:'Active'},
            { $set: { userBid: filteredDrivers} },
            { new: true } // Set { new: true } to return the updated document
        );
        res.status(200).send({ message: filteredDrivers });
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal server error" });
    }
    
}

exports.cancel_user_private_ride = async (req, res) => {

    try {
        const {userId} = req.body
        
        await Rides.findOneAndUpdate(
            { userId: userId, status:'Active'},
            { $set: { status: 'Cancelled'} },
            { new: true } // Set { new: true } to return the updated document
        );
        res.status(200).send({ message: 'Ride Cancelled' });
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal server error" });
    }
    
}

exports.user_raiseFare_private_ride = async (req, res) => {

    try {
        const {userId, price} = req.body
        console.log('req.body',req.body)
        const private = await Rides.findOne({userId: userId, status:'Active'});
        console.log(private)
       
        await Rides.findOneAndUpdate(
            { userId: userId, status:'Active' },
            { $set: { cash: price} },
            { new: true } // Set { new: true } to return the updated document
        );
        res.status(200).send({ message: "Fare Raise" });
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal server error" });
    }
    
}

exports.get_user_rides = async (req, res) => {
   
    try {
        // Fetch rides with status 'Active'
        const rides = await Rides.find({ userId: req.query.id, status: 'Active' });
    
        // Use Promise.all to fetch user data for each ride concurrently
        const ridesWithUserData = await Promise.all(rides.map(async (ride) => {
          // Fetch the user data based on userID
          const user = await UserSchema.findOne({ _id: ride.userId });
    
          // Append the user data to the ride object
          return {
            ...ride.toObject(),
            user, // Adding user data
          };
        }));
    
        // return ridesWithUserData;
        return res.status(200).send({ rides: ridesWithUserData });
      } catch (error) {
        return res.status(400).send({ rides: "Error" });
        throw error;
      }
    
}

exports.get_my_active_rides = async (req, res) => {
  
    
    try {
        // console.log(req.query.id)
        const driver = await DriverSchema.findOne({userId: req.query.id})
       
        const privateAndSharedActive = await Promise.all([
            RidePrivate.find({
                driverId: req.query.id,
                status: "Active"
            }),
            RideShared.find({
                driverId: req.query.id,
                status: "Active"
            })
          ]);
        
        // Iterate over private rides and add driver data
        const privateRidesWithDriver = privateAndSharedActive.flat().map(ride => {
            // Add driver data to the ride object
            return { ...ride.toObject(), driver: driver.toObject() };
        });

        // console.log(privateRidesWithDriver)
          const ridesActive = privateRidesWithDriver.flat();
          if (ridesActive){
            return res.status(200).send({ rides : ridesActive });
          }
          return res.status(400).send({ rides: "No Data Found" });
    } catch (e) {
        return res.status(500).send({ error: e.message });
    }

}

exports.get_my_completed_rides = async (req, res) => {
  
    
    try {
        // console.log(req.query.id)
        const driver = await DriverSchema.findOne({userId: req.query.id})
       
        const privateAndSharedActive = await Promise.all([
            RidePrivate.find({
                driverId: req.query.id,
                status: "Completed"
            }),
            RideShared.find({
                driverId: req.query.id,
                status: "Completed"
            })
          ]);
        
        // Iterate over private rides and add driver data
        const privateRidesWithDriver = privateAndSharedActive.flat().map(ride => {
            // Add driver data to the ride object
            return { ...ride.toObject(), driver: driver.toObject() };
        });

        // console.log(privateRidesWithDriver)
          const ridesActive = privateRidesWithDriver.flat();
          if (ridesActive){
            return res.status(200).send({ rides : ridesActive });
          }
          return res.status(400).send({ rides: "No Data Found" });
    } catch (e) {
        return res.status(500).send({ error: e.message });
    }

}

exports.get_my_accepted_rides = async (req, res) => {
  
    try {
        // console.log(req.query.id)
        
       
        const acceptedRides = await Promise.all([
            Rides.findOne({
                userId: req.query.id,
                status: "Accepted"
            })
          ]);
        

        // console.log(privateRidesWithDriver)
          const ridesAccept = acceptedRides.flat();
          if (acceptedRides){
            return res.status(200).send({ rides : ridesAccept });
          }
          return res.status(400).send({ rides: "No Data Found" });
    } catch (e) {
        return res.status(500).send({ error: e.message });
    }

}

exports.get_bid_private_ride = async (req, res) => {
  
    try {
        console.log(req.query.id)
        
            const Ride = await Rides.findOne({ _id: req.query.id, status: "Active" });
        

        // console.log(privateRidesWithDriver)
        //   const ridesAccept = acceptedRides.flat();
          console.log(Ride)
          if (Ride){
            return res.status(200).send({ rides : Ride });
          }
          return res.status(400).send({ rides: "No Data Found" });
    } catch (e) {
        return res.status(500).send({ error: e.message });
    }

}

exports.get_all_active_rides = async (req, res) => {
  
    
    try {
        const privateAndSharedActive = await Promise.all([
            RidePrivate.find({ status: "Active" }),
            RideShared.find({ status: "Active" })
          ]);
          
          const allRides = privateAndSharedActive.flat();
          
          const ridesWithDriver = await Promise.all(allRides.map(async (ride) => {
            const driver = await DriverSchema.findOne({ userId: ride.driverId });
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

exports.create_user_ride = async (req, res) => {
    const {locationName,currentLocation, destination, time, ride, cash, tripType, type,userBid, seats, description, userId, stopOver, rating} = req.body
    console.log('req.body',req.body)
    if (!userId || !currentLocation || !destination || !cash || !tripType || !time || !seats){
        return res.status(400).send({message: 'Some Fields are not Selected'})
    }
    else{
        try{
            const newRide =  Rides({
                userId: userId,
                userBid: userBid,
                locationName:locationName,
                currentLocation: currentLocation,
                destination: destination,
                time: time,
                ride: ride,
                cash: cash,
                tripType: tripType,
                type: type,
                seats: seats,
                description: description
            })
    
            const savedRide = await newRide.save()
    
            return res.status(200).send({message: "Ride Saved Successfully", ride: savedRide})
        }
        catch(e){
            return res.status(400).send({error: e.message})

        }
        
    }
    
}

exports.get_suggested_shared_rides = async (req, res) => {
  
    
    try {
        console.log("i am hare")
        const {seats } = req.query
        
        console.log('req.query:', typeof seats);
        const noseats = parseInt(seats);
        const privateAndSharedActive = await RideShared.find({
            type: 'Shared',
            // tripType: tripType,

            availableSeats: { $gte: noseats }, // availableSeats should be greater than or equal to seats
            status: "Active"
        })

        console.log(" result is : ", privateAndSharedActive)
        
        // const queryTime = moment(new Date()); // Assuming 'time' is the provided time
        // console.log(queryTime.toDate())
        // const upperTimeLimit = queryTime.clone().add(20, 'minutes').toDate();
        
        // const filteredRides = privateAndSharedActive.filter(ride => {
        //     const rideTime = moment(ride.time, moment.ISO_8601);
        //     return rideTime.isBetween(queryTime, upperTimeLimit, undefined, '[]'); // inclusive of start and end
        // });

        // console.log("filtered rides are : ", filteredRides)

        const ridesWithDetails = await Promise.all(privateAndSharedActive.map(async ride => {
            
            const vehicle = await Vehicle.findOne({ userId: ride.driverId, status: 'Active' });
            const driver = await DriverSchema.findOne({ userId: ride.driverId });

            // Step 4: Add vehicle and driver data to the ride
            return {
                ...ride.toObject(), // Convert Mongoose document to plain object
                vehicle,
                driver
            };
        }));

            // console.log('Rides with Details:', ridesWithDetails);
        
          if (ridesWithDetails){
            return res.status(200).send({ rides : ridesWithDetails });
          }
          else if (!ridesWithDetails){
            return res.status(200).send({ rides: "No Data Found" });
          }

          return res.status(400).send({ rides: "No Data Found" });
    } catch (e) {
        return res.status(500).send({ error: e.message });
    }

}
