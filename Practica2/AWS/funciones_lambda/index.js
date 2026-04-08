const AWS = require('aws-sdk');
const parser = require('lambda-multipart-parser');

const s3 = new AWS.S3();

exports.handler = async (event) => {
    try {
        const result = await parser.parse(event);
        const file = result.files[0];
        const bucketName = process.env.BUCKET_NAME; // Asegúrate que se llame así en AWS

        const key = `files/${Date.now()}-${file.filename}`;

        await s3.putObject({
            Bucket: bucketName,
            Key: key,
            Body: file.content,
            ContentType: file.contentType
        }).promise();

        const url = `https://${bucketName}.s3.amazonaws.com/${key}`;

        return {
            statusCode: 200,
            headers: {
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Methods": "POST, OPTIONS"
            },
            body: JSON.stringify({ url, message: "¡Carga exitosa!" })
        };
    } catch (error) {
        console.error(error);
        return {
            statusCode: 500,
            body: JSON.stringify({ error: error.message })
        };
    }
};