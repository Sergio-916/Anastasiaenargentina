import unittest
from unittest.mock import MagicMock

from sqlalchemy.dialects import postgresql
from sqlmodel import Session

from app.api.routes.tours import read_tours


class TourOrderingTests(unittest.TestCase):
    def test_query_orders_by_date_and_typed_time_before_pagination(self) -> None:
        session = MagicMock(spec=Session)
        session.exec.return_value.all.return_value = []

        self.assertEqual(read_tours(session=session, skip=1, limit=2), [])

        statement = session.exec.call_args.args[0]
        sql = str(
            statement.compile(
                dialect=postgresql.dialect(),
                compile_kwargs={"literal_binds": True},
            )
        )
        self.assertIn(
            "ORDER BY tour_date.date, CAST(tour_date.time AS TIME WITHOUT TIME ZONE), tour_date.id",
            sql,
        )
        self.assertIn("LIMIT 2 OFFSET 1", sql)
