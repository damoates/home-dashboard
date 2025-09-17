import { parseArgs } from "node:util";
import bcrypt from "bcrypt";
import admins from './db/admins';

const { values: {name, pw}} = parseArgs({
  options: {
    name: {
      type: "string",
      short: "n",
    },
    pw: {
      type: "string",
      short: "p",
    },
  },
});

if (name && pw) {
    const admin = {
        username: name,
        pwhash: bcrypt.hashSync(pw, 10)
    }
    admins.insertOrUpdateAdmin(admin)
    .then((result) => {
        console.log("Admin created with id: ", result);
    })
    .catch((err) => {
        console.log(err);
    });
}
