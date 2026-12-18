import type { NextConfig } from "next";
import { withBotId } from "botid/next/config";

const config: NextConfig = {
  devIndicators: false,
  images: { qualities: [75, 82, 90] },
};

export default withBotId(config);
