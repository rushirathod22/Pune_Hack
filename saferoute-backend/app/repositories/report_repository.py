import uuid
from typing import List, Optional, Dict
from datetime import datetime, timedelta
from app.repositories.db import get_connection
from app.models.enums import ReportCategory, ReportStatus
from app.schemas.report_schema import ReportCreate, ReportResponse, CivicAnalyticsResponse

class ReportRepository:
    @staticmethod
    def _row_to_report(row) -> ReportResponse:
        return ReportResponse(
            id=row["id"],
            category=ReportCategory(row["category"]),
            description=row["description"],
            latitude=row["latitude"],
            longitude=row["longitude"],
            area_label=row["area_label"],
            severity=row["severity"],
            verifications_count=row["verifications_count"],
            status=ReportStatus(row["status"]),
            expires_at=datetime.fromisoformat(row["expires_at"].replace("Z", "")),
            created_at=datetime.fromisoformat(row["created_at"].replace("Z", "")),
            resolved_at=datetime.fromisoformat(row["resolved_at"].replace("Z", "")) if row["resolved_at"] else None,
        )

    @staticmethod
    def list_reports(include_resolved: bool = True) -> List[ReportResponse]:
        now_iso = datetime.utcnow().isoformat()
        with get_connection() as conn:
            cursor = conn.cursor()
            if include_resolved:
                cursor.execute(
                    "SELECT * FROM community_reports WHERE expires_at > ? ORDER BY created_at DESC",
                    (now_iso,)
                )
            else:
                cursor.execute(
                    "SELECT * FROM community_reports WHERE expires_at > ? AND status != 'RESOLVED' ORDER BY created_at DESC",
                    (now_iso,)
                )
            return [ReportRepository._row_to_report(r) for r in cursor.fetchall()]

    @staticmethod
    def create_report(data: ReportCreate) -> ReportResponse:
        rep_id = f"rep_{uuid.uuid4().hex[:8]}"
        now = datetime.utcnow()
        expires = now + timedelta(days=data.expires_in_days)
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                INSERT INTO community_reports
                (id, category, description, latitude, longitude, area_label, severity, verifications_count, status, expires_at, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, 1, 'ACTIVE', ?, ?)
            """, (
                rep_id,
                data.category.value,
                data.description,
                data.latitude,
                data.longitude,
                data.area_label or f"{round(data.latitude, 4)}, {round(data.longitude, 4)}",
                data.severity,
                expires.isoformat(),
                now.isoformat(),
            ))
            conn.commit()
            cursor.execute("SELECT * FROM community_reports WHERE id = ?", (rep_id,))
            return ReportRepository._row_to_report(cursor.fetchone())

    @staticmethod
    def verify_report(report_id: str) -> Optional[ReportResponse]:
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                UPDATE community_reports
                SET verifications_count = verifications_count + 1,
                    status = CASE WHEN status = 'ACTIVE' AND verifications_count + 1 >= 3 THEN 'VERIFIED' ELSE status END
                WHERE id = ?
            """, (report_id,))
            conn.commit()
            cursor.execute("SELECT * FROM community_reports WHERE id = ?", (report_id,))
            row = cursor.fetchone()
            return ReportRepository._row_to_report(row) if row else None

    @staticmethod
    def resolve_report(report_id: str) -> Optional[ReportResponse]:
        now_iso = datetime.utcnow().isoformat()
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                UPDATE community_reports
                SET status = 'RESOLVED', resolved_at = ?
                WHERE id = ?
            """, (now_iso, report_id))
            conn.commit()
            cursor.execute("SELECT * FROM community_reports WHERE id = ?", (report_id,))
            row = cursor.fetchone()
            return ReportRepository._row_to_report(row) if row else None

    @staticmethod
    def get_analytics() -> CivicAnalyticsResponse:
        reports = ReportRepository.list_reports(include_resolved=True)
        total = len(reports)
        resolved = sum(1 for r in reports if r.status == ReportStatus.RESOLVED)
        active = sum(1 for r in reports if r.status in (ReportStatus.ACTIVE, ReportStatus.VERIFIED))
        by_cat: Dict[str, int] = {}
        hotspots: List[str] = []
        for r in reports:
            by_cat[r.category.value] = by_cat.get(r.category.value, 0) + 1
            if r.verifications_count >= 3 and r.status != ReportStatus.RESOLVED and r.area_label:
                hotspots.append(f"{r.area_label} ({r.category.value.replace('_', ' ').title()})")
        rate = round((resolved / total * 100.0), 1) if total > 0 else 0.0
        return CivicAnalyticsResponse(
            total_reports=total,
            active_or_verified=active,
            resolved_count=resolved,
            resolution_rate_percent=rate,
            by_category=by_cat,
            repeat_hotspots=hotspots,
        )
