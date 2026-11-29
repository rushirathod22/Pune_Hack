from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field

class AgentChatRequest(BaseModel):
    emergency_id: str
    token: Optional[str] = None
    message: str = Field(..., min_length=1)

class AgentChatResponse(BaseModel):
    response: str
    tools_used: List[str] = []
    timestamp: str

class AgentActionRequest(BaseModel):
    emergency_id: str
    tool_name: str
    parameters: Dict[str, Any] = Field(default_factory=dict)
    token: Optional[str] = None

class AgentActionResponse(BaseModel):
    success: bool
    tool_name: str
    result: Any
    message: Optional[str] = None

class AgentStatusResponse(BaseModel):
    session_id: str
    emergency_id: str
    status: str
    conversation_turns: int

class AnalyzeFrameRequest(BaseModel):
    emergency_id: str
    token: Optional[str] = None
    image_base64: str = Field(..., min_length=20)
    prompt_context: Optional[str] = ""

class AnalyzeFrameResponse(BaseModel):
    analyzed: bool
    provider: str
    observation: str
    gesture_detected: Optional[str] = None
