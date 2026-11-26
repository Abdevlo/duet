import { randomBytes } from "node:crypto";
import webpush from "web-push";

const k = webpush.generateVAPIDKeys();
console.log(`NEXT_PUBLIC_VAPID_PUBLIC_KEY=${k.publicKey}\nVAPID_PRIVATE_KEY=${k.privateKey}\nCRON_SECRET=${randomBytes(24).toString("hex")}`);
