const { S3Client, DeleteObjectCommand } = require("@aws-sdk/client-s3");
const { Upload } = require("@aws-sdk/lib-storage");
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

require('dotenv').config();

const bucketName = process.env.AWS_BUCKET_NAME;
const region = process.env.AWS_BUCKET_REGION;
const accessKeyId = process.env.AWS_ACCESS_KEY;
const secretAccessKey = process.env.AWS_SECRET_KEY;
const assetUrl = process.env.AWS_ASSET_URL;

const s3 = new S3Client({
    region,
    credentials: {
        accessKeyId,
        secretAccessKey
    }
});

// Uploads a file to S3

async function uploadFile(file, bucketFolder) {
  // 1) Produce the same uniqueKey that you will store in S3:
  const uniqueKey = `${uuidv4()}_${file.originalname}`;

  const uploadParams = {
    Bucket: bucketName,
    Body: file.buffer,
    Key: bucketFolder + uniqueKey,   // e.g. "public/d979ab61-..._WhatsApp Image 2025-05-20 at 11.33.24 AM.jpg"
    ContentType: file.mimetype
  };

  // 2) Perform the upload:
  await new Upload({
    client: s3,
    params: uploadParams
  }).done();

  // 3) Return the key you used in S3 (so that the caller can build a correct URL):
  return bucketFolder + uniqueKey;     // e.g. "public/d979ab61-..._WhatsApp Image 2025-05-20 at 11.33.24 AM.jpg"
}


// Updates a file in S3
async function updateFile(file, bucketFolder, url) {
    const fileStream = fs.createReadStream(file.path);

    if (url) {
        url = url.replace(assetUrl, "");
        if (url) {
            const params = {
                Key: url,
                Bucket: bucketName
            };
            await s3.send(new DeleteObjectCommand(params));
        }
    }

    const uploadParams = {
        Bucket: bucketName,
        Body: fileStream,
        Key: bucketFolder + file.filename,
        ContentType: file.mimetype
    };

    const upload = new Upload({
        client: s3,
        params: uploadParams
    });

    return upload.done();
}

// Uploads a video file to S3
async function uploadVideo(file, bucketFolder) {
    const fileStream = fs.createReadStream(file.path);

    const uploadParams = {
        Bucket: bucketName,
        Body: fileStream,
        Key: bucketFolder + file.filename,
        ContentType: "video/mp4"
    };

    const upload = new Upload({
        client: s3,
        params: uploadParams
    });

    return upload.done();
}

// Deletes a file from S3
async function deleteFile(bucket, key) {
    const params = { Bucket: bucket, Key: key };
    console.log('Bucket name:', params.Bucket);
    await s3.send(new DeleteObjectCommand(params));
}

exports.deleteFile = deleteFile;
exports.uploadFile = uploadFile;
exports.updateFile = updateFile;
exports.uploadVideo = uploadVideo;
