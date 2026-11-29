import uuid
from typing import List, Optional
from datetime import datetime
from app.repositories.db import get_connection
from app.models.entities import Journey, LocationUpdate
from app.models.enums import JourneyStatus
from app.schemas.journey_schema import JourneyCreate, JourneyLocationUpdate

class JourneyRepository:
    @staticmethod
    def create(user_id: str, data: JourneyCreate) -> Journey:
        journey_id = str(uuid.uuid4())
        now_iso = datetime.utcnow().isoformat()
        
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                INSERT INTO journeys
                (id, user_id, origin_lat, origin_lng, origin_label, destination_lat, destination_lng,
                 destination_label, selected_route_id, distance_km, estimated_duration_mins, status, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                journey_id,
                user_id,
                data.origin_lat,
                data.origin_lng,
                data.origin_label,
                data.destination_lat,
                data.destination_lng,
                data.destination_label,
                data.selected_route_id,
                data.distance_km,
                data.estimated_duration_mins,
                JourneyStatus.PLANNED.value,
                now_iso
            ))
            conn.commit()
            
        return JourneyRepository.get_by_id(journey_id)

    @staticmethod
    def get_by_id(journey_id: str) -> Optional[Journey]:
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM journeys WHERE id = ?", (journey_id,))
            row = cursor.fetchone()
            if not row:
                return None
            return Journey(
                id=row["id"],
                user_id=row["user_id"],
                origin_lat=row["origin_lat"],
                origin_lng=row["origin_lng"],
                origin_label=row["origin_label"],
                destination_lat=row["destination_lat"],
                destination_lng=row["destination_lng"],
                destination_label=row["destination_label"],
                selected_route_id=row["selected_route_id"],
                distance_km=row["distance_km"],
                estimated_duration_mins=row["estimated_duration_mins"],
                status=JourneyStatus(row["status"]),
                started_at=datetime.fromisoformat(row["started_at"]) if row["started_at"] else None,
                ended_at=datetime.fromisoformat(row["ended_at"]) if row["ended_at"] else None,
                created_at=datetime.fromisoformat(row["created_at"]),
            )

    @staticmethod
    def update_status(journey_id: str, status: JourneyStatus) -> Optional[Journey]:
        now_iso = datetime.utcnow().isoformat()
        with get_connection() as conn:
            cursor = conn.cursor()
            if status == JourneyStatus.IN_PROGRESS:
                cursor.execute("""
                    UPDATE journeys SET status = ?, started_at = ? WHERE id = ?
                """, (status.value, now_iso, journey_id))
            elif status in (JourneyStatus.COMPLETED, JourneyStatus.CANCELLED):
                cursor.execute("""
                    UPDATE journeys SET status = ?, ended_at = ? WHERE id = ?
                """, (status.value, now_iso, journey_id))
            else:
                cursor.execute("""
                    UPDATE journeys SET status = ? WHERE id = ?
                """, (status.value, journey_id))
            conn.commit()
        return JourneyRepository.get_by_id(journey_id)

    @staticmethod
    def add_location_update(
        latitude: float,
        longitude: float,
        journey_id: Optional[str] = None,
        emergency_id: Optional[str] = None,
        accuracy_meters: float = 10.0,
        speed_mps: Optional[float] = None,
        heading: Optional[float] = None
    ) -> LocationUpdate:
        update_id = str(uuid.uuid4())
        now_iso = datetime.utcnow().isoformat()
        
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                INSERT INTO location_updates
                (id, journey_id, emergency_id, latitude, longitude, accuracy_meters, speed_mps, heading, recorded_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                update_id,
                journey_id,
                emergency_id,
                latitude,
                longitude,
                accuracy_meters,
                speed_mps,
                heading,
                now_iso
            ))
            conn.commit()
            
        return LocationUpdate(
            id=update_id,
            journey_id=journey_id,
            emergency_id=emergency_id,
            latitude=latitude,
            longitude=longitude,
            accuracy_meters=accuracy_meters,
            speed_mps=speed_mps,
            heading=heading,
            recorded_at=datetime.fromisoformat(now_iso)
        )

    @staticmethod
    def get_latest_location_for_emergency(emergency_id: str) -> Optional[LocationUpdate]:
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                SELECT * FROM location_updates
                WHERE emergency_id = ?
                ORDER BY recorded_at DESC
                LIMIT 1
            """, (emergency_id,))
            row = cursor.fetchone()
            if not row:
                return None
            return LocationUpdate(
                id=row["id"],
                journey_id=row["journey_id"],
                emergency_id=row["emergency_id"],
                latitude=row["latitude"],
                longitude=row["longitude"],
                accuracy_meters=row["accuracy_meters"],
                speed_mps=row["speed_mps"],
                heading=row["heading"],
                recorded_at=datetime.fromisoformat(row["recorded_at"])
            )

    @staticmethod
    def get_latest_location_for_journey(journey_id: str) -> Optional[LocationUpdate]:
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                SELECT * FROM location_updates
                WHERE journey_id = ?
                ORDER BY recorded_at DESC
                LIMIT 1
            """, (journey_id,))
            row = cursor.fetchone()
            if not row:
                return None
            return LocationUpdate(
                id=row["id"],
                journey_id=row["journey_id"],
                emergency_id=row["emergency_id"],
                latitude=row["latitude"],
                longitude=row["longitude"],
                accuracy_meters=row["accuracy_meters"],
                speed_mps=row["speed_mps"],
                heading=row["heading"],
                recorded_at=datetime.fromisoformat(row["recorded_at"])
            )
