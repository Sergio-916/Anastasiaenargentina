import {
  Badge,
  Box,
  Flex,
  Heading,
  Image,
  List,
  ListItem,
  Stack,
  Text,
} from "@chakra-ui/react";

import { formatDateRange } from "./eventFormatters";
import { formatTourTimeRange } from "@/utils/tourTime";

const dateFormatter = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  month: "long",
});

export default function InstagramCardGroupTours({ tours, startDate, endDate }) {
  const isSparse = tours.length > 0 && tours.length <= 2;
  const hasInlineTime = tours.length <= 3;
  const imageHeight = ({ 0: "240px", 1: "380px", 2: "460px", 3: "380px" })[tours.length] || "300px";
  const isGrid = tours.length >= 4 && tours.length <= 6;
  const columns = isGrid ? Math.ceil(tours.length / 2) : 1;
  const isDense = columns === 3 || tours.length > 6;
  const dateRange = formatDateRange({ start_date: startDate, end_date: endDate });

  return (
    <Box
      as="article"
      data-testid="group-tours-card"
      w="full"
      h="full"
      bg="#f7fbfa"
      color="gray.900"
      overflow="hidden"
      display="flex"
      flexDirection="column"
    >
      <Stack spacing={4} px={18} pt={8} pb={7} flex="1" minH={0}>
        <Flex gap={4} wrap="wrap" flexShrink={0}>
          <Badge bg="teal.100" color="teal.900" borderRadius="full" px={5} py={2} fontSize="xl">
            Экскурсии
          </Badge>
          <Badge bg="orange.100" color="orange.900" borderRadius="full" px={5} py={2} fontSize="xl">
            Ближайшее
          </Badge>
        </Flex>

        <Heading as="h1" color="teal.950" fontSize="5xl" lineHeight="shorter" letterSpacing="0" flexShrink={0}>
          Групповые экскурсии Анастасии Шимук
        </Heading>

        <Text fontSize="2xl" fontWeight="800" color="gray.800" flexShrink={0}>
          📅 {dateRange}
        </Text>

        <Box
          w="full"
          h={imageHeight}
          data-testid="tour-image"
          flexShrink={0}
          bg="#f7fbfa"
          display="flex"
          justifyContent="center"
          alignItems="center"
          overflow="hidden"
        >
          <Image
            src="/instagram_title/group-tours.png"
            alt="Панорама Буэнос-Айреса"
            w="full"
            h="full"
            objectFit="contain"
            objectPosition="center"
            boxShadow="0 18px 40px rgba(15, 118, 110, 0.18)"
          />
        </Box>

        <Box flex="1" minH={0}>
          <Box bg="white" borderWidth="2px" borderColor="teal.100" borderRadius="xl" px={5} py={4} h="full">
            {tours.length ? (
              <List
                data-testid="tour-list"
                display="grid"
                gridTemplateColumns={`repeat(${columns}, minmax(0, 1fr))`}
                gridTemplateRows={isGrid ? "repeat(2, minmax(0, 1fr))" : undefined}
                gridAutoRows={isSparse ? "1fr" : undefined}
                gap={isDense ? 3 : 4}
                h="full"
                alignContent={isSparse || isGrid ? "stretch" : "start"}
              >
                {tours.map((tour, index) => (
                  <ListItem
                    key={tour.date_id}
                    data-testid="tour-item"
                    minW={0}
                    display="flex"
                    flexDirection="column"
                    justifyContent={isSparse ? "center" : "flex-start"}
                    pt={index >= columns ? 3 : 0}
                    borderTopWidth={index >= columns ? "1px" : 0}
                    borderColor="teal.100"
                  >
                    <Text fontSize={isDense ? "2xl" : "3xl"} fontWeight="700" lineHeight="short" overflowWrap="anywhere">
                      {tour.name}
                    </Text>
                    <Text fontSize={isDense ? "xl" : "2xl"} lineHeight="short" mt={1}>
                      📅 {dateFormatter.format(new Date(`${tour.raw_date}T00:00:00`))}
                      {hasInlineTime && tour.time ? ` · 🕒 ${formatTourTimeRange(tour.time, tour.duration)}` : ""}
                    </Text>
                    {!hasInlineTime && tour.time && (
                      <Text fontSize={isDense ? "xl" : "2xl"} lineHeight="short" mt={1}>
                        🕒 {formatTourTimeRange(tour.time, tour.duration)}
                      </Text>
                    )}
                    <Text fontSize={isDense ? "xl" : "2xl"} color="gray.800" lineHeight="short" mt={1}>
                      🎟️ {tour.cost || "Уточните цену"}
                    </Text>
                  </ListItem>
                ))}
              </List>
            ) : (
              <Text fontSize="3xl" lineHeight="short">
                На этой неделе групповые экскурсии не запланированы.
              </Text>
            )}
          </Box>
        </Box>

        <Stack spacing={3} color="gray.800" flexShrink={0}>
          <Text fontSize="2xl" fontWeight="600" color="teal.900" lineHeight="short">
            Запись в директ или под постом
          </Text>
          <Text fontSize="2xl" lineHeight="short">
            Еще больше событий - в описании и на сайте
          </Text>
          <Text fontSize="2xl" lineHeight="short">
            Если вашей даты нет, вы можете заказать индивидуальную экскурсию на
            удобное вам время.
          </Text>
        </Stack>
      </Stack>

      <Flex px={18} pt={2} pb={4} minH="5%" flexShrink={0} justify="space-between" align="flex-end" gap={6} borderTopWidth="1px" borderTopColor="teal.100">
        <Flex gap={3} wrap="wrap" maxW="70%">
          {["экскурсии", "БуэносАйрес"].map((tag) => (
            <Badge
              key={tag}
              bg="gray.100"
              color="gray.800"
              borderRadius="full"
              px={4}
              py={2}
              fontSize="xl"
              textTransform="none"
            >
              #{tag}
            </Badge>
          ))}
        </Flex>
        <Stack spacing="2px" align="flex-end" color="teal.900">
          <Text fontSize="2xl" fontWeight="800">anastasiaenargentina</Text>
          <Text fontSize="lg">Гид по Буэнос-Айресу</Text>
        </Stack>
      </Flex>
    </Box>
  );
}
