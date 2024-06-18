const Trip = require('../../models/Trips/Trips')
const axios = require('axios')

const trip = async (req, res) => {

    const {userId, rideId, tripStatus} = req.body

    
    if (!userId || !rideId || !tripStatus){
        return res.send({message: 'Some Fields are not Selected'})
    }
    else{
        console.log(req.body)
        try{
            const newTrip = Trip({
                userId: userId,
                rideId: rideId,
                tripStatus: tripStatus
            })

            newTrip.save()

            return res.send({message: "Trip Status Changed Successfully"})
        }catch(e){
            return res.send({error: e})
        }
    }
}

const tripStatus = async (req, res) => {

    const {tripId, tripStatus} = req.body

    
    if (!tripId || !tripStatus){
        return res.send({message: 'Some Fields are not Selected'})
    }
    else{
        console.log(req.body)
        try{
            await Trip.findByIdAndUpdate(tripId, {tripStatus: tripStatus})

            return res.send({message: "Trip Updated Successfully"})
        }catch(e){
            return res.send({error: e.message})
        }
    }
}

module.exports = {
    trip,
    tripStatus
}