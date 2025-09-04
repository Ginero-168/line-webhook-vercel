// api/webhook.js  (Node.js Serverless on Vercel)
const ACCESS_TOKEN = process.env.LINE_CHANNEL_ACCESS_TOKEN;

async function replyMessage(replyToken, text) {
  // ส่งข้อความกลับเข้าแชต (reply API)
  await fetch("https://api.line.me/v2/bot/message/reply", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${ACCESS_TOKEN}`
    },
    body: JSON.stringify({
      replyToken,
      messages: [{ type: "text", text }]
    })
  });
}

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).end();

  // อ่าน raw body เองเพื่อกันปัญหา Content-Type แปลก ๆ
  let raw = "";
  await new Promise((resolve) => {
    req.on("data", (c) => (raw += c));
    req.on("end", resolve);
  });

  let body = {};
  try { body = JSON.parse(raw || "{}"); } catch (_) {}

  for (const ev of body.events || []) {
    // ล็อก groupId/roomId ไว้ใช้งาน
    if (ev.source?.type === "group")  console.log("Group ID =", ev.source.groupId);
    if (ev.source?.type === "room")   console.log("Room ID =", ev.source.roomId);

    // ตัวอย่าง: ตอบกลับเมื่อมีคนพิมพ์ในกลุ่ม
    if (ev.type === "message" && ev.replyToken) {
      await replyMessage(ev.replyToken, "บอทรับแล้วค่ะ ✅");
    }

    // หรือทักทายตอนถูกเชิญเข้ากลุ่ม
    if (ev.type === "join" && ev.replyToken) {
      await replyMessage(ev.replyToken, "สวัสดีกลุ่มค่ะ ขอบคุณที่เชิญ!");
    }
  }

  return res.status(200).json({ ok: true });
};
