const SERVER_URL = (
    process.env.MEDICALFIELD_SERVER_URL ||
    'http://127.0.0.1:3000'
).replace(/\/+$/, '');

module.exports = {

    SERVER_URL,

    AUTH_URL: process.env.AUTH_URL ||
        `${SERVER_URL}/api/auth`,

    PEOPLE_URL: process.env.PEOPLE_URL ||
        `${SERVER_URL}/api/people`,

    MEDICAL_URL: process.env.MEDICAL_URL ||
        `${SERVER_URL}/api/medical`,

    DEVICE_ID: process.env.DEVICE_ID ||
        'MEDICALFIELD-DEVICE-001'

};
