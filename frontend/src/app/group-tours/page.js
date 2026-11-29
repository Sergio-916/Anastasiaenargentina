import {
  Container,
  Heading,
  List,
  ListItem,
  Text,
  Link,
} from "@chakra-ui/react";
import { getBackendUrl } from "@/utils/settings";
import NoGroupTours from "@/app/components/NoGroupTours";
import GroupTourBooking from "@/app/components/GroupTourBooking";

export const metadata = {
  title: "Групповые экскурсии",
  description: "Групповые экскурсии по Буэнос Айресу",
  alternates: {
    canonical: "/group-tours",
  },
};

export default async function GroupToursPage() {
  const res = await fetch(`${getBackendUrl()}/api/v1/tours/`, { cache: "no-store" });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Failed to fetch tours: ${res.status}. ${body.slice(0, 200)}`);
  }

  const scheduledTours = await res.json();

  const parseRawDate = (dateStr) => {
    const [year, month, day] = dateStr.split("-").map(Number);
    return new Date(year, month - 1, day);
  };

  const formatDate = (dateStr) => {
    const date = parseRawDate(dateStr);
    return date.toLocaleDateString("ru-RU", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const monthNames = {
  1: "Январь",
  2: "Февраль",
  3: "Март",
  4: "Апрель",
  5: "Май",
  6: "Июнь",
  7: "Июль",
  8: "Август",
  9: "Сентябрь",
  10: "Октябрь",
  11: "Ноябрь",
  12: "Декабрь",
};
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  const currentMonthName = monthNames[currentMonth];
  const nextMonthDate = new Date(currentYear, currentMonth, 1);
  const nextYear = nextMonthDate.getFullYear();
  const nextMonth = nextMonthDate.getMonth() + 1;
  const nextMonthName = monthNames[nextMonth];

  const filteredTours = scheduledTours.filter((tour) => {
    const tourDate = parseRawDate(tour.raw_date);
    const tourMonth = tourDate.getMonth() + 1;
    const tourYear = tourDate.getFullYear();

    return (
      (tourYear === currentYear && tourMonth === currentMonth) ||
      (tourYear === nextYear && tourMonth === nextMonth)
    );
  });


  if (filteredTours.length === 0) {
    return <NoGroupTours />;
  }

  return (
    <Container maxW="container.lg" minH={["none", "none", "75vh"]}>
      <Heading as="h1" size="lg" m={4}>
        Расписание экскурсий на {currentMonthName}
        { nextMonthName ? ` и ${nextMonthName}` : ""}
      </Heading>
      <Text mb={4} color="gray.600" fontSize="sm">
        Нажмите на экскурсию, чтобы узнать подробности и условия записи.
      </Text>
      <List>
        {filteredTours.map((tour) => (
          <ListItem key={tour.date_id}>
            <Link href={`/group-tours/${tour.slug}/${tour.date_id}`}>
              📅 {formatDate(tour.raw_date)} {tour.time} - {tour.name}
            </Link>
          </ListItem>
        ))}
      </List>
      <GroupTourBooking />
    </Container>
  );
}
