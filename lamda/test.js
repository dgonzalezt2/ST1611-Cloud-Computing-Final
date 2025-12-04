import { handler } from "./index.js";

handler({
  body: JSON.stringify({
    userName: "David",
    email: "maincra12@yopmail.com"
  })
}).then(console.log);
