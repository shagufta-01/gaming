const httpStatusCodes = require('../utils/httpStatus.json');

function errorHandler(err, req, res, next) {
    console.error('maneesh err:', err);

    let statusCode = 500;
    let errorMessage = 'Internal Server Error';

    if (err.statusCode && httpStatusCodes[err.statusCode]) {
        statusCode = err.statusCode;
        errorMessage = httpStatusCodes[err.statusCode];
    }

    res.status(statusCode).json({ error: errorMessage });
}

module.exports = errorHandler;
