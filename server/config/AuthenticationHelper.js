const bcrypt = require("bcrypt");
const saltRounds = 10; // Standard salt rounds for hashing

const hashPassword = async (password) => {
  if (!password) {
    return null;
  }
  try {
    const salt = await bcrypt.genSalt(saltRounds);
    const hash = await bcrypt.hash(password, salt);
    return hash;
  } catch (error) {
    console.error("Error hashing password:", error);
    throw new Error("Failed to hash password during creation.");
  }
};

const comparePassword = async (password, hashed) => {
  return bcrypt.compare(password, hashed);
};

module.exports = {
  hashPassword,
  comparePassword,
};
