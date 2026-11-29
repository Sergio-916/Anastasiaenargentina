import { Link, Text } from "@chakra-ui/react";

export default function GroupTourBooking({
  whatsappMessage = "Привет! Меня интересует экскурсия",
}) {
  const contacts = [
    {
      label: "Директ инстаграм",
      href: "https://ig.me/m/anastasiaenargentina/",
    },
    {
      label: "WhatsApp",
      href: `https://wa.me/541127588458?text=${encodeURIComponent(whatsappMessage)}`,
    },
  ];

  return (
    <>
      <Text mt={4}>
        👉Запись в{" "}
        {contacts.map(({ label, href }, index) => (
          <span key={label}>
            {index > 0 && " или "}
            <Link
              href={href}
              color="#004D40"
              textDecoration="underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              {label}
            </Link>
          </span>
        ))}
      </Text>
      <Text my={4}>
        Если вашей даты нет, вы можете заказать индивидуальную экскурсию на
        удобное вам время.
      </Text>
    </>
  );
}
