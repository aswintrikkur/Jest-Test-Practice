/**
 * Simple token generator used by tests/examples.
 * This avoids adding a JWT dependency for the exercise.
 * In a real app replace this with a signed JWT (jsonwebtoken).
 */
module.exports.generateToken = function (userId) {
	// return a simple opaque token that includes the id and timestamp
	return `token-${String(userId)}-${Date.now()}`;
};

// also support direct require('../utils/generateToken') returning the function
module.exports = { generateToken: module.exports.generateToken };
