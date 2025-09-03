// Vercel Node.js Serverless Function
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).end();

  const body = req.body || {};
  (body.events || []).forEach(ev => {
    if (ev.source?.type === "group") console.log("Group ID =", ev.source.groupId);
    if (ev.source?.type === "room")  console.log("Room ID =", ev.source.roomId);
  });

  return res.status(200).json({ ok: true });
};
