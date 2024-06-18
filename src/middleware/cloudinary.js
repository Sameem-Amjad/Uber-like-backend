var cloudinary = require('cloudinary').v2
require("dotenv").config(); // Load environment variables from a .env file into process.env

cloudinary.config({ 
  cloud_name: process.env.cloud_name, 
  api_key: process.env.api_key, 
  api_secret: process.env.api_secret 
});

const uploadImageToCloudinary = async (file) => {
    try {
      // Upload image to Cloudinary
      const result = await cloudinary.uploader.upload(file, {
        resource_type: 'auto' // Automatically detect the resource type (image/video/raw)
    });
      console.log('result.secure_url',result.secure_url)
  
      // Extract and return the public URL of the uploaded image
      return result.secure_url;
    } catch (error) {
      console.error('Error uploading image to Cloudinary:', error);
      throw error;
    }
};

module.exports= {
    uploadImageToCloudinary
}


