const fs = require("fs");
const bcrypt = require("bcryptjs");

async function resetPassword() {
  const data = JSON.parse(fs.readFileSync("data.json", "utf8"));

  const admin = data.users.find(user => user.email === "admin");

  if (!admin) {
    console.log("Admin tapilmadi!");
    return;
  }

  admin.password = await bcrypt.hash("123456", 10);

  fs.writeFileSync("data.json", JSON.stringify(data, null, 2));

  console.log("Admin sifresi 123456 olaraq yenilendi!");
}

resetPassword();
