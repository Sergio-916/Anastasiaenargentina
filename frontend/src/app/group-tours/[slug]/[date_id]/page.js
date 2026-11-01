import { getBackendUrl } from "@/utils/settings";
import { notFound } from "next/navigation";
import NextLink from "next/link";
import {
  Box,
  Heading,
  Text,
  VStack,
  SimpleGrid,
  Container,
  Divider,
  Link,
} from "@chakra-ui/react";

// Force dynamic rendering for this page
export const dynamic = 'force-dynamic';

// Fetch tour by slug and date_id
async function fetchTour(slug, date_id) {
  const res = await fetch(`${getBackendUrl()}/api/v1/tours/${slug}/${date_id}`, {
    cache: 'no-store',
  });
  if (!res.ok) {
    if (res.status === 404) {
      return null;
    }
    const body = await res.text().catch(() => "");
    throw new Error(`fetchTour failed: ${res.status} ${body.slice(0,200)}`);
  }

  return await res.json();
}


export async function generateMetadata({ params }) {
  const { slug, date_id } = params;
  const tour = await fetchTour(slug, date_id);
  const canonicalPath = `/group-tours/${encodeURIComponent(slug)}/${encodeURIComponent(date_id)}`;

  if (!tour) {
    return {
      title: "Тур не найден",
      description: "Запрошенный тур не существует.",
      alternates: {
        canonical: canonicalPath,
      },
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  return {
    title: tour.name,
    description: tour.description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: tour.name,
      description: tour.description,
      url: canonicalPath,
      type: "website",
    },
  };
}


export default async function TourPage({ params }) {
  const { slug, date_id } = params;
  const tour = await fetchTour(slug, date_id);

  if (!tour) {
    notFound();
  }

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("ru-RU", {
      day: "numeric",
      month: "long",
    });
  };

  const formatHours = (minutes) => {
    const hours = Math.floor(minutes / 60);
    if (hours === 1) return `${hours} час`;

    return `${hours} часа`;
  };

  return (
    <Container maxW="container.lg" mt={4} minH={["none", "none", "75vh"]}>
      <Box>
        <SimpleGrid columns={[1, null, 2]} spacing={4}>
          <VStack align="start">
            <Heading as="h1" size="lg">{tour.name}</Heading>
            <Text>⏱ Длительность: {formatHours(tour.duration)}</Text>
            {tour.max_capacity && (
              <Text>👥 Максимум: {tour.max_capacity} человек</Text>
            )}
            <Text>💸 Стоимость: {tour.cost}</Text>
            {tour.additional_cost && (
              <Text>Доп. расходы: {tour.additional_cost}</Text>
            )}
          </VStack>
          <VStack align="start">
            <Text>📍 Где встречаемся:</Text>
            <Text>{tour.meeting_point}</Text>
            <Text>
              📅 Когда: {formatDate(tour.date)}, {tour.time}
            </Text>
          </VStack>
        </SimpleGrid>
        <Divider my={4} />

        <Box mt={2} mb={4}>
          <Text fontSize="md">{tour.description}</Text>
          {tour.additional_description && (
            <Text fontSize="md" color="gray.600" mt={2}>
              {tour.additional_description}
            </Text>
          )}
        </Box>
        <Text mt={4}>
          👉Запись в{" "}
          <Link
            as={NextLink}
            color="#004D40"
            fontWeight="bold"
            textDecoration="underline"
            target="_blank"
            rel="noopener noreferrer"
            href="https://ig.me/m/anastasiaenargentina/"
          >
            Директ инстаграм
          </Link>{" "}
          или{" "}
          <Link
            as={NextLink}
            color="#004D40"
            fontWeight="bold"
            textDecoration="underline"
            target="_blank"
            rel="noopener noreferrer"
            href={`https://wa.me/541127588458?text=${encodeURIComponent(`Привет! Меня интересует групповая экскурсия «${tour.name}» ${formatDate(tour.date)}.`)}`}
          >
            WhatsApp
          </Link>
        </Text>
        <Text my={4}>
          Если вашей даты нет, вы можете заказать индивидуальную экскурсию на
          удобное вам время.
        </Text>
      </Box>
    </Container>
  );
}
