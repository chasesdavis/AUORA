export const productLaunchUsage = `import { productLaunchCollection } from "./collection.js";
import { productLaunchFixtures } from "./fixture.js";
import { productLaunchParameters } from "./parameters.js";

const fixture = productLaunchFixtures.find(({ id }) => id === "developer-tool");

if (!fixture) throw new Error("Product launch fixture is unavailable.");

export const launchComposition = {
  collection: productLaunchCollection,
  fixture,
  parameters: productLaunchParameters,
};`;
