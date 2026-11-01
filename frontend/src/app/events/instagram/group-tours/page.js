import { Box } from "@chakra-ui/react";

import InstagramCardGroupTours from "@/app/components/Events/InstagramCardGroupTours";
import { addDays, getInstagramWeekStart } from "@/utils/instagramDates";
import { getBackendUrl } from "@/utils/settings";

export const dynamic = "force-dynamic";

async function fetchTours() {
  const tours = [];
  const limit = 100;

  for (let skip = 0; ; skip += limit) {
    const res = await fetch(
      `${getBackendUrl()}/api/v1/tours/?skip=${skip}&limit=${limit}`,
      { cache: "no-store" },
    );
    if (!res.ok) throw new Error(`Failed to fetch tours: ${res.status}`);

    const page = await res.json();
    tours.push(...page);
    if (page.length < limit) return tours;
  }
}

export default async function InstagramGroupToursPage() {
  const today = new Date();
  const weekStart = getInstagramWeekStart(today);
  const weekEnd = addDays(weekStart, 6);
  const tours = (await fetchTours()).filter(
    (tour) => tour.raw_date >= weekStart && tour.raw_date <= weekEnd,
  );

  return (
    <Box w="1080px" h="1350px" overflow="hidden">
      <InstagramCardGroupTours
        tours={tours}
        startDate={weekStart}
        endDate={weekEnd}
      />
    </Box>
  );
}
