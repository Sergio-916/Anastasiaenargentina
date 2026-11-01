import { Box, Text } from "@chakra-ui/react";

function formatDate(date) {
  return new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    month: "2-digit",
  }).format(new Date(`${date}T00:00:00`));
}

export default function EventsInstagramTitle({ startDate, endDate }) {
  const dateRange = `${formatDate(startDate)} - ${formatDate(endDate)}`;

  return (
    <Box
      w="full"
      h="full"
      position="relative"
      overflow="hidden"
      bgImage="url('/instagram_title/instagram-front.png')"
      bgSize="cover"
      bgPosition="center"
    >
      <Text
        position="absolute"
        top="26%"
        left={0}
        right={0}
        color="#000000"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="52px"
        lineHeight="1.2"
        fontWeight="900"
        letterSpacing="0.04em"
        fontVariantNumeric="tabular-nums"
        textAlign="center"
      >
        {dateRange}
      </Text>
    </Box>
  );
}
