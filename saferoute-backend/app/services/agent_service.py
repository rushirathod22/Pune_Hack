from typing import List, Tuple
from app.agents.orchestrator import AgentOrchestrator
from app.agents.tools import AgentTools

class AgentService:
    @staticmethod
    async def chat(emergency_id: str, message: str) -> Tuple[str, List[str]]:
        return await AgentOrchestrator.process_message(emergency_id, message)

    @staticmethod
    async def execute_tool(emergency_id: str, tool_name: str, parameters: dict):
        if tool_name == "get_emergency_status":
            return await AgentTools.get_emergency_status(emergency_id)
        elif tool_name == "get_latest_location":
            return await AgentTools.get_latest_location(emergency_id)
        elif tool_name == "get_journey_details":
            journey_id = parameters.get("journey_id", "")
            return await AgentTools.get_journey_details(journey_id)
        elif tool_name == "get_contact_status":
            return await AgentTools.get_contact_status(emergency_id)
        elif tool_name == "request_escalation":
            reason = parameters.get("reason", "Manual tool action")
            return await AgentTools.request_escalation(emergency_id, reason)
        elif tool_name == "get_nearby_assistance":
            lat = parameters.get("latitude", 0.0)
            lng = parameters.get("longitude", 0.0)
            radius = parameters.get("radius_meters", 3000)
            return await AgentTools.get_nearby_assistance(lat, lng, radius)
        else:
            return {"error": f"Tool '{tool_name}' is unauthorized or not recognized."}
