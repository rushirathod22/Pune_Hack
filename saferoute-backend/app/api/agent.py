from datetime import datetime
from fastapi import APIRouter, HTTPException, status
from app.schemas.agent_schema import (
    AgentChatRequest,
    AgentChatResponse,
    AgentActionRequest,
    AgentActionResponse,
    AgentStatusResponse,
    AnalyzeFrameRequest,
    AnalyzeFrameResponse,
)
from app.services.agent_service import AgentService
from app.services.vision_service import VisionService
from app.repositories.emergency_repository import EmergencyRepository
from app.security.sharing_tokens import hash_token

router = APIRouter(prefix="/agent", tags=["AI Agent"])

def _verify_agent_access(emergency_id: str, token: str | None):
    if token:
        session = EmergencyRepository.get_sharing_session_by_token_hash(hash_token(token))
        if not session or session.emergency_id != emergency_id or session.revoked_at is not None or session.expires_at < datetime.utcnow():
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Unauthorized token for this emergency")
    else:
        event = EmergencyRepository.get_by_id(emergency_id)
        if not event:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Emergency event not found")

@router.post("/chat", response_model=AgentChatResponse)
async def agent_chat(request: AgentChatRequest):
    _verify_agent_access(request.emergency_id, request.token)
    response_text, tools_used = await AgentService.chat(request.emergency_id, request.message)
    return AgentChatResponse(
        response=response_text,
        tools_used=tools_used,
        timestamp=datetime.utcnow().isoformat() + "Z"
    )

@router.post("/action", response_model=AgentActionResponse)
async def execute_agent_action(request: AgentActionRequest):
    _verify_agent_access(request.emergency_id, request.token)
    result = await AgentService.execute_tool(request.emergency_id, request.tool_name, request.parameters)
    if "error" in result:
        return AgentActionResponse(
            success=False,
            tool_name=request.tool_name,
            result=result,
            message=result["error"]
        )
    return AgentActionResponse(
        success=True,
        tool_name=request.tool_name,
        result=result
    )

@router.get("/status/{emergency_id}", response_model=AgentStatusResponse)
async def get_agent_status(emergency_id: str):
    event = EmergencyRepository.get_by_id(emergency_id)
    if not event:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Emergency event not found")
    return AgentStatusResponse(
        session_id=f"agent_{emergency_id[:8]}",
        emergency_id=emergency_id,
        status="ACTIVE" if event.status not in ("RESOLVED", "CANCELLED") else "STANDBY",
        conversation_turns=0
    )

@router.post("/analyze-frame", response_model=AnalyzeFrameResponse)
async def analyze_camera_frame(request: AnalyzeFrameRequest):
    _verify_agent_access(request.emergency_id, request.token)
    result = await VisionService.analyze_camera_frame(
        request.image_base64,
        request.prompt_context or ""
    )
    return AnalyzeFrameResponse(**result)
