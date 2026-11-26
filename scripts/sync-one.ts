import "./load-env";
import { syncSeason } from "../src/lib/sync-season";

async function main() {
  const total = await syncSeason("FALL", 2026);
  console.log("done:", total, "anime saved");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => process.exit());
