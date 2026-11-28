import { AccessToken } from 'livekit-server-sdk';

const apiKey = "APIQY2EaiquaEH5";
const apiSecret = "••••••••••••••••••••••••••••••••";// Put your actual secret here temporarily

try {
  const at = new AccessToken(apiKey, apiSecret, { identity: "test-user" });
  at.addGrant({ roomJoin: true, room: "test-room" });
  const token = await at.toJwt();
  console.log("SUCCESS! Generated Token:", token);
} catch (err) {
  console.error("FAILED to generate token:", err);
}