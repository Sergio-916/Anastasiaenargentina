"""Test event replacement using an isolated in-memory database."""

import unittest
from datetime import date

from sqlalchemy import create_engine
from sqlalchemy.exc import IntegrityError
from sqlmodel import Session, select

from scripts.seed_events import Event, seed_events


def make_event(slug: str, *, is_long_term: bool = False) -> Event:
    return Event(
        slug=slug,
        title=slug,
        category="Culture",
        summary_short="Short description",
        summary_long="Long description",
        start_date=date(2026, 11, 2),
        timezone="America/Argentina/Buenos_Aires",
        city="Buenos Aires",
        country="Argentina",
        language="ru",
        price_type="free",
        status="scheduled",
        is_long_term=is_long_term,
        is_visible=True,
    )


class SeedEventsTest(unittest.TestCase):
    def setUp(self) -> None:
        self.engine = create_engine("sqlite://")
        Event.__table__.create(self.engine)
        with Session(self.engine) as session:
            session.add_all([make_event("old"), make_event("long-term", is_long_term=True)])
            session.commit()

    def tearDown(self) -> None:
        self.engine.dispose()

    def stored_slugs(self) -> set[str]:
        with Session(self.engine) as session:
            return {event.slug for event in session.exec(select(Event)).all()}

    def test_replaces_short_and_long_term_events(self) -> None:
        with Session(self.engine) as session:
            result = seed_events(session, [make_event("new")], dry_run=False)
        self.assertEqual(result, (2, 1))
        self.assertEqual(self.stored_slugs(), {"new"})

    def test_replaces_existing_slug_without_force(self) -> None:
        incoming = make_event("old")
        incoming.title = "Replacement title"
        with Session(self.engine) as session:
            seed_events(session, [incoming], dry_run=False)
        with Session(self.engine) as session:
            event = session.exec(select(Event)).one()
            self.assertEqual(event.title, "Replacement title")

    def test_dry_run_does_not_delete_or_insert(self) -> None:
        with Session(self.engine) as session:
            result = seed_events(session, [make_event("new")], dry_run=True)
        self.assertEqual(result, (2, 1))
        self.assertEqual(self.stored_slugs(), {"old", "long-term"})

    def test_insert_failure_rolls_back_deletion(self) -> None:
        invalid = Event(slug="invalid")
        with Session(self.engine) as session:
            with self.assertRaises(IntegrityError):
                seed_events(session, [make_event("new"), invalid], dry_run=False)
        self.assertEqual(self.stored_slugs(), {"old", "long-term"})

    def test_duplicate_slugs_are_rejected_before_deletion(self) -> None:
        with Session(self.engine) as session:
            with self.assertRaisesRegex(ValueError, "Duplicate event slug"):
                seed_events(session, [make_event("duplicate"), make_event("duplicate")], dry_run=False)
        self.assertEqual(self.stored_slugs(), {"old", "long-term"})

    def test_empty_input_clears_events(self) -> None:
        with Session(self.engine) as session:
            result = seed_events(session, [], dry_run=False)
        self.assertEqual(result, (2, 0))
        self.assertEqual(self.stored_slugs(), set())


if __name__ == "__main__":
    unittest.main()
