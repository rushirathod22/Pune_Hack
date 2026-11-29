import os
import json
from datetime import datetime
from typing import Dict, Any, List, Tuple
from app.config import settings
from app.agents.tools import AgentTools
from app.agents.prompts import SYSTEM_PROMPT
from app.repositories.emergency_repository import EmergencyRepository

class AgentOrchestrator:
    @staticmethod
    async def process_message(
        emergency_id: str,
        user_message: str
    ) -> Tuple[str, List[str]]:
        """
        Processes a conversational message from a trusted contact.
        Executes deterministic authorized tools first, then refines with Gemini if configured
        (falling back gracefully to the deterministic response if Gemini is unavailable).
        Returns: (response_text, list_of_tools_used)
        """
        deterministic_text, tools_used = await AgentOrchestrator._deterministic_react_process(
            emergency_id, user_message
        )

        if settings.GEMINI_API_KEY:
            try:
                from google import genai
                client = genai.Client(api_key=settings.GEMINI_API_KEY)
                prompt = (
                    f"{SYSTEM_PROMPT}\n\n"
                    f"VERIFIED TOOL CONTEXT (DO NOT CONTRADICT OR INVENT FACTS BEYOND THIS):\n"
                    f"{deterministic_text}\n\n"
                    f"TRUSTED CONTACT QUESTION: {user_message}\n\n"
                    f"Respond calmly, concisely, and factually in 2-4 sentences."
                )
                res = client.models.generate_content(
                    model=settings.GEMINI_MODEL,
                    contents=prompt,
                )
                gemini_text = (res.text or "").strip()
                if gemini_text:
                    return gemini_text, tools_used
            except Exception:
                pass

        return deterministic_text, tools_used

    @staticmethod
    async def _deterministic_react_process(
        emergency_id: str,
        message: str
    ) -> Tuple[str, List[str]]:
        """
        Deterministic ReAct engine: maps trusted contact questions to verified tool calls,
        executes the real backend tools, and synthesizes a calm, factual response.
        """
        msg_lower = message.lower()
        tools_used: List[str] = []
        
        # 1. Fetch baseline status
        status_data = await AgentTools.get_emergency_status(emergency_id)
        tools_used.append("get_emergency_status")
        user_name = status_data.get("user_name", "the user")
        status_val = status_data.get("status", "TRIGGERED")
        trigger_type = status_data.get("trigger_type", "UNKNOWN")
        
        response_parts = [
            f"I am Sathi, an AI assistant coordinating for {user_name}."
        ]
        if trigger_type in ("SILENT_2_TAP", "SILENT_HAND_GESTURE"):
            response_parts.append(
                f"{user_name} activated a silent discreet alert ({trigger_type.replace('_', ' ').lower()}) and may not be able to speak safely without revealing their location. I am speaking on their behalf."
            )
        elif trigger_type == "TRIPLE_TAP_POLICE":
            response_parts.append(
                f"{user_name} activated a high-priority 3-tap alert requesting nearest police/hospital discovery and live location sharing."
            )
        
        # Check intent: Escalation request
        if any(w in msg_lower for w in ["escalate", "alert more", "secondary", "tier 2", "higher alert"]):
            esc_data = await AgentTools.request_escalation(emergency_id, reason="Requested by trusted contact via Sathi chat")
            tools_used.append("request_escalation")
            response_parts.append(
                f"I have successfully escalated this emergency event to ESCALATED status at {datetime.utcnow().strftime('%H:%M:%S')} UTC. Backup contacts and alert channels are now activated."
            )
            return " ".join(response_parts), tools_used
            
        # Check intent: Police / Hospital / Help
        if any(w in msg_lower for w in ["police", "hospital", "station", "help nearby", "assistance", "doctor", "emergency services"]):
            loc_data = await AgentTools.get_latest_location(emergency_id)
            tools_used.append("get_latest_location")
            if loc_data.get("location_available"):
                lat = loc_data["latitude"]
                lng = loc_data["longitude"]
                help_data = await AgentTools.get_nearby_assistance(lat, lng)
                tools_used.append("get_nearby_assistance")
                
                polices = help_data.get("police_stations", [])
                hosps = help_data.get("hospitals", [])
                
                response_parts.append(
                    f"Based on {user_name}'s location near {loc_data.get('address', 'current coordinates')}:"
                )
                if polices:
                    p = polices[0]
                    response_parts.append(
                        f"Nearest police station: {p['name']} (~{p['distance_meters']}m away, Phone: {p.get('phone') or '112'})."
                    )
                if hosps:
                    h = hosps[0]
                    response_parts.append(
                        f"Nearest medical facility: {h['name']} (~{h['distance_meters']}m away)."
                    )
                response_parts.append(
                    "You can also tap the 'Directions' button in the dashboard to navigate directly."
                )
                return " ".join(response_parts), tools_used
                
        # Check intent: Location inquiry
        if any(w in msg_lower for w in ["where", "location", "coords", "place", "address", "map", "gps"]):
            loc_data = await AgentTools.get_latest_location(emergency_id)
            tools_used.append("get_latest_location")
            if loc_data.get("location_available"):
                rec_time = loc_data.get("recorded_at", "recently")
                response_parts.append(
                    f"{user_name}'s latest verified location was recorded at {rec_time} near: {loc_data.get('address')} "
                    f"(Accuracy: ±{loc_data.get('accuracy_meters', 10):.1f}m)."
                )
            else:
                response_parts.append(
                    f"Live GPS coordinates for {user_name} are currently pending or unconfirmed from the mobile device."
                )
            return " ".join(response_parts), tools_used
            
        # Check intent: Journey / Destination inquiry
        event = EmergencyRepository.get_by_id(emergency_id)
        if event and event.journey_id and any(w in msg_lower for w in ["going", "destination", "journey", "route", "trip", "eta"]):
            j_data = await AgentTools.get_journey_details(event.journey_id)
            tools_used.append("get_journey_details")
            response_parts.append(
                f"{user_name} was on an active journey from {j_data.get('origin')} towards {j_data.get('destination')} "
                f"({j_data.get('distance_km', 0):.1f} km, estimated ~{j_data.get('estimated_duration_mins', 0)} mins)."
            )
            return " ".join(response_parts), tools_used
            
        # General status summary
        loc_data = await AgentTools.get_latest_location(emergency_id)
        tools_used.append("get_latest_location")
        
        status_desc = f"An emergency was triggered via {trigger_type.replace('_', ' ').lower()} and is currently {status_val}."
        response_parts.append(status_desc)
        if loc_data.get("location_available"):
            response_parts.append(f"Latest confirmed location: {loc_data.get('address')}.")
        response_parts.append(
            "How can I assist you? You can ask where they are, inquire about nearby police stations, or ask me to escalate."
        )
        
        return " ".join(response_parts), tools_used
