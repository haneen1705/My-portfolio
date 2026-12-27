import { initBotId } from "botid/client/core";

// Vercel BotID. Add a path here for every route or server action that
// should be checked, then call checkBotId() from "botid/server" inside it.
initBotId({
  protect: [{ path: "/api/contact", method: "POST" }],
});
