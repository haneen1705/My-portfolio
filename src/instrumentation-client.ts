import { initBotId } from "botid/client/core";

// Vercel BotID. Add a path here for every route or server action that
// should be checked, then call checkBotId() from "botid/server" inside it.
// The site has no forms or API routes yet, so nothing is protected.
initBotId({
  protect: [],
});
