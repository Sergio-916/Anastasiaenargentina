import asyncio
import unittest
from datetime import date

from sqlalchemy.orm import sessionmaker
from sqladmin.forms import get_model_form
from sqlmodel import Session, SQLModel, create_engine
from starlette.datastructures import FormData

from app.api.routes.tours import TourDetailResponse
from app.models import Tour


class TourAdditionalCostTests(unittest.TestCase):
    def test_tour_can_be_saved_without_additional_cost(self) -> None:
        engine = create_engine("sqlite://")
        SQLModel.metadata.create_all(engine, tables=[Tour.__table__])
        tour = Tour(
            name="Walking tour",
            duration=120,
            cost="50",
            meeting_point="Main square",
            description="City walk",
            additional_description="Bring water",
            slug="walking-tour",
        )

        with Session(engine) as session:
            session.add(tour)
            session.commit()
            session.refresh(tour)
            self.assertIsNone(tour.additional_cost)

        engine.dispose()

    def test_admin_form_accepts_empty_additional_cost(self) -> None:
        form_class = asyncio.run(
            get_model_form(
                Tour,
                session_maker=sessionmaker(),
                only=["additional_cost"],
            )
        )
        form = form_class(formdata=FormData({"additional_cost": ""}))
        self.assertTrue(form.validate(), form.errors)
        self.assertFalse(form.additional_cost.flags.required)

    def test_admin_form_preserves_additional_cost_length_limit(self) -> None:
        form_class = asyncio.run(
            get_model_form(
                Tour,
                session_maker=sessionmaker(),
                only=["additional_cost"],
            )
        )
        form = form_class(formdata=FormData({"additional_cost": "x" * 51}))
        self.assertFalse(form.validate())

    def test_api_response_accepts_missing_and_null_additional_cost(self) -> None:
        response = TourDetailResponse(
            name="Walking tour",
            slug="walking-tour",
            description="City walk",
            additional_description="Bring water",
            duration=120,
            cost="50",
            meeting_point="Main square",
            max_capacity=None,
            date=date(2026, 12, 1),
            time="10:00",
            date_id=1,
        )
        self.assertIsNone(response.additional_cost)
        self.assertIsNone(
            TourDetailResponse.model_validate(response.model_dump()).additional_cost
        )
