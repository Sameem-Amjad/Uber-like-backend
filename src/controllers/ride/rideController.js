const Ride = require("../../models/Rides/Rides");

// Book a ride Controller
const rideBook = async (req, res) => {
    const {locationName,currentLocation, destination, time, status,ride, cash, tripType, type,userBid, seats, description, userId, stopOver, rating} = req.body

    if (!userId || !currentLocation || !destination || !status || !cash || !tripType || !time || !seats){
        return res.status(200).send({message: 'Some Fields are not Selected'})
    }
    else{
        try{
            const newRide = await Ride({
                userId: userId,
                userBid: userBid,
                locationName:locationName,
                currentLocation: currentLocation,
                destination: destination,
                time: time,
                ride: ride,
                status: status,
                cash: cash,
                tripType: tripType,
                type: type,
                seats: seats,
                description: description,
                stopOver: stopOver,
                rating: rating
            })
    
            newRide.save()
    
            return res.status(200).send({message: "Ride Saved Successfully"})
        }
        catch(e){
            return res.status(200).send({error: e.message})

        }
        
    }
    
}

module.exports = {
    rideBook
}