const { uploadFile } = require('../bucket');
const catchAsync = require("./../utils/catchAsync");
const sharp = require('sharp');

exports.awsImageUrl = catchAsync(async (req, res) => {
  try {
    const file = req.file;
    const bucketFolder = 'public/';

    // 1) Compress/resize, change extension, etc.
    const compressedImageBuffer = await sharp(file.buffer)
      .resize({ width: 800 })
      .jpeg({ quality: 80 })
      .toBuffer();

    file.buffer = compressedImageBuffer;
    file.originalname = file.originalname.replace(/\.[^/.]+$/, ".jpg");

    // 2) Upload, and get back the final S3 key
    const finalKey = await uploadFile(file, bucketFolder);
    //    finalKey might be: "public/d979ab61-5833-4246-b880-a635690f91b5_WhatsApp Image 2025-05-20 at 11.33.24 AM.jpg"

    // 3) Build the public URL from AWS_ASSET_URL + finalKey:
    //    Wrapped in encodeURI() so that spaces become %20 (or you could use encodeURIComponent).
    const imageUrl = encodeURI(`${process.env.AWS_ASSET_URL}${finalKey}`);
    console.log(imageUrl,"imageUrl")

    res.send({ status: true, msg: "success", data: imageUrl });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: 'Error uploading file' });
  }
});
