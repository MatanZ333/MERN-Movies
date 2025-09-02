const fs = require("fs");
const path = require("path");

// Generic read/write helpers
const readJSON = (fileName) => {
  const filePath = path.resolve(__dirname, `../data/${fileName}`);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, "[]"); // Create file if it doesn't exist
  }
  const data = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(data);
};

const writeJSON = (fileName, data) => {
  const filePath = path.resolve(__dirname, `../data/${fileName}`);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
};

// Specific exports
module.exports = {
  readUsers: () => readJSON("Users.json"),
  writeUsers: (data) => writeJSON("Users.json", data),
  readPermissions: () => readJSON("Permissions.json"),
  writePermissions: (data) => writeJSON("Permissions.json", data),
};
