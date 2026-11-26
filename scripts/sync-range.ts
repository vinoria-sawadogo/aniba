import "./load-env";
import { syncSeason } from "../src/lib/sync-season";
import type { Season } from "../src/lib/anilist";

const SEASONS: Season[] = ["WINTER", "SPRING", "SUMMER", "FALL"];
const FIRST_YEAR = 2022;
const LAST_YEAR = 2027;

async function main() {
  let grandTotal = 0;

  for (let year = FIRST_YEAR; year <= LAST_YEAR; year++) {
    for (const season of SEASONS) {
      if (year === LAST_YEAR && season !== "WINTER") {
        continue;
      }

      grandTotal += await syncSeason(season, year);
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }

  console.log("all done:", grandTotal, "anime saved");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => process.exit());
