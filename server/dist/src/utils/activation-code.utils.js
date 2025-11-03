"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateActivationCode = generateActivationCode;
exports.getActivationTokenExpiryDate = getActivationTokenExpiryDate;
exports.isActivationTokenExpired = isActivationTokenExpired;
function generateActivationCode() {
    const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    const numbers = '23456789';
    let code = '';
    for (let i = 0; i < 3; i++) {
        code += letters.charAt(Math.floor(Math.random() * letters.length));
    }
    code += '-';
    for (let i = 0; i < 3; i++) {
        code += numbers.charAt(Math.floor(Math.random() * numbers.length));
    }
    return code;
}
function getActivationTokenExpiryDate(days = 30) {
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + days);
    return expiryDate;
}
function isActivationTokenExpired(expiresAt) {
    return new Date() > expiresAt;
}
//# sourceMappingURL=activation-code.utils.js.map