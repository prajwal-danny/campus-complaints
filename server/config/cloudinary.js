const cloudinary = require("cloudinary").v2;

const name = (process.env.CLOUDINARY_CLOUD_NAME || "").trim();
const key = (process.env.CLOUDINARY_API_KEY || "").trim();
const secret = (process.env.CLOUDINARY_API_SECRET || "").trim();


cloudinary.config({
  cloud_name: name,
  api_key: key,
  api_secret: secret,
});

module.exports = cloudinary;