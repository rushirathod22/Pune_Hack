from typing import List
from fastapi import APIRouter, HTTPException, Query, status
from app.schemas.report_schema import ReportCreate, ReportResponse, CivicAnalyticsResponse
from app.repositories.report_repository import ReportRepository

router = APIRouter(prefix="/reports", tags=["Community Reports & Civic Analytics"])

@router.get("", response_model=List[ReportResponse])
async def list_community_reports(include_resolved: bool = Query(default=True)):
    return ReportRepository.list_reports(include_resolved=include_resolved)

@router.post("", response_model=ReportResponse, status_code=status.HTTP_201_CREATED)
async def create_community_report(data: ReportCreate):
    return ReportRepository.create_report(data)

@router.post("/{report_id}/verify", response_model=ReportResponse)
async def verify_community_report(report_id: str):
    rep = ReportRepository.verify_report(report_id)
    if not rep:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Report not found")
    return rep

@router.post("/{report_id}/resolve", response_model=ReportResponse)
async def resolve_community_report(report_id: str):
    rep = ReportRepository.resolve_report(report_id)
    if not rep:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Report not found")
    return rep

@router.get("/analytics", response_model=CivicAnalyticsResponse)
async def get_civic_analytics():
    return ReportRepository.get_analytics()
