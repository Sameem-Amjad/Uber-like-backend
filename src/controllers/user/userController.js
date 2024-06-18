const User = require("../../models/User/User");
const Driver = require("../../models/Driver/Driver");
const bcrypt = require("bcryptjs");
const axios = require("axios")
const uploadImage = require('../../middleware/cloudinary')
const twilio = require('twilio');

require("dotenv").config();
  
const otpSend = async (mobile) => {

    const accountSid = process.env.ACCOUNT_SID;
    const authToken = process.env.AUTH_TOKEN;
    const client = require('twilio')(accountSid, authToken);

    client.verify.v2.services(process.env.SERVICES_SID)
        .verifications
        .create({to: mobile, channel: 'sms'})
        .then((verification) => {
            return verification.status
        }).catch((e)=> {
            return e
        })
}



const otpVerification = async (req, res) => {

    const {name, email, phone, password, refferal, code, created_at} = req.body

    const accountSid = process.env.ACCOUNT_SID;
    const authToken = process.env.AUTH_TOKEN;
    const client = require('twilio')(accountSid, authToken);

    client.verify.v2.services(process.env.SERVICES_SID)
    .verificationChecks
    .create({to: `${phone}`, code: `${code}`})
    .then(async (verification_check) => {
        if (!name || !email || ! phone || !password){
            return res.status(400).send({message: 'Please Fill in all the Fields'})
        }
        else{
            const newUser = User({
                email: email,
                name: name,
                phone: phone,
                password: password,
                refferal: refferal,
                created_at: new Date()
            })

            const hash = await bcrypt.genSalt(10)
            newUser.password = await bcrypt.hash(password, hash)
            
            if(verification_check.status === "approved"){   
                try {
                    await newUser.save();
                    return res.status(200).json({ message: 'User Registered Successfully', user: newUser });
                } catch (error) {
                    if (error.name === 'MongoError' && error.code === 11000) {
                        // Duplicate key error
                        return res.status(400).json({ message: 'Email already exists' });
                    } else {
                        // Other errors
                        return res.status(400).json({ message: 'Failed to register user', error: error.message });
                    }
                }
            }
            else{
                return res.status(400).json({message: 'Otp Not Verified'})
            } 
        }
        
    }).catch((e) => {
        return res.status(400).json({message: 'Error:',e})
    })
}
// Sign up controller
const signup = async (req, res) => {
    
    const {phone} = req.body;
    console.log(req.body)
    const accountSid = process.env.ACCOUNT_SID;
    const authToken = process.env.AUTH_TOKEN;
    const client = require('twilio')(accountSid, authToken);

    client.verify.v2.services(process.env.SERVICES_SID)
        .verifications
        .create({to: phone, channel: 'sms'})
        .then((verification) => {
            
            res.status(200).send({ otp: verification.status });
        }).catch((error)=> {
            
            res.status(400).send({error: error });
        })
   
        // otpSend(phone)
    // .then(() => {
    //     res.status(200).send({ otp: 'OTP sent successfully' });
    // })
    // .catch((error) => {
    //     console.log(123)
    //     res.send({error: error });
    // });


}

// Login controller 
const login = async (req, res) => {

    const {password, email} = req.body
    if (!email || !password){
        return res.send({message: 'Please Fill in all the Fields'})
    }
    
    try{
        const user = await User.findOne({email:email})
        console.log(user)
        if(!user) {
            return res.status(400).send({message: 'Invalid Email'})
        }
        else{
            const match = await bcrypt.compare(password, user.password)
            if(match){
                return res.send({message: 'User Logged In Successfully', user: user})
            }
            else{
                return res.status(400).send({message: 'Invalid Password'})
            }
        }
    }
    catch(err) {
        return res.status(400).send({error: err})
    }
    
}

const otpSendEmail = async (req, res) => {
    const {email} = req.body

    const accountSid = process.env.ACCOUNT_SID;
    const authToken = process.env.AUTH_TOKEN;
    const client = require('twilio')(accountSid, authToken);

    client.verify.v2.services(process.env.SERVICES_SID)
        .verifications
        .create({to: email, channel: 'sms'})
        .then((verification) => {
            return verification.status
        });
}

const forgotPassword = async (req, res) => {
    const {email, password} = req.body
    if (!email){
        return res.send({message: 'Please Fill in all the Fields'})
    }
    else{
        try{
            const user = await User.findOne({email:email})
            if(!user) {
                return res.send({message: 'Invalid Email'})
            }
            else{

                const hash = await bcrypt.genSalt(10)
                user.password = await bcrypt.hash(password, hash);
                user.save();
                
            }
        }
        catch(err) {
            return res.send({error: err})
        }
    }
}

const add_driver = async (req, res) => {

    const {name, email, phone, earn, government_id, vehicleId, rating, userId} = req.body
    
    if (!name || !email || !phone || !government_id || !userId){
        return res.send({message: 'Please Fill in all the Fields'})
    }
    else{
        // Get the path of the uploaded file
        // const filePath = req.file.path;
        var id_Card_front_image =  req.files.id_Card_front_image
        var id_Card_back_image =  req.files.id_Card_back_image
        var student_Card_image =  req.files.student_Card_image
        var license_Card_image =  req.files.license_Card_image

        // Upload the file to Cloudinary
        if (id_Card_front_image){
            id_Card_front_image = await uploadImage.uploadImageToCloudinary(req.files.id_Card_front_image[0].path);
        }
        if (id_Card_back_image){
            id_Card_back_image = await uploadImage.uploadImageToCloudinary(req.files.id_Card_back_image[0].path);    
        }
        if (student_Card_image){
            student_Card_image = await uploadImage.uploadImageToCloudinary(req.files.student_Card_image[0].path); 
        }
        if (license_Card_image){
            license_Card_image = await uploadImage.uploadImageToCloudinary(req.files.license_Card_image[0].path);
        }
        
        const driverData = Driver({
            userId: userId,
            email: email,
            name: name,
            phone: phone,
            earn: earn,
            government_id: government_id,
            vehicleId: vehicleId,
            rating: rating,
            joined_on: new Date(),
            id_Card_front_image: id_Card_front_image,
            id_Card_back_image: id_Card_back_image,
            student_Card_image: student_Card_image,
            license_Card_image: license_Card_image
        })
        
        const driver = new Driver(driverData);
        await driver.save();

        return res.json({message: 'Driver Registered Successfully'})

    }
}



module.exports =  {
    signup,
    login,
    otpVerification,
    otpSendEmail,
    add_driver
};