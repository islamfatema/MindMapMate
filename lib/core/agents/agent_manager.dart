import 'agent.dart';
import 'agent_type.dart';
import 'communication_agent.dart';
import 'social_agent.dart';
import 'forge_agent.dart';

class AgentManager {
  AgentManager();

  final Map<AgentType, Agent> _agents = {
    AgentType.communication: CommunicationAgent(),
    AgentType.social: SocialAgent(),
    AgentType.forge: ForgeAgent(),
  };

  Agent? getAgent(AgentType type) {
    return _agents[type];
  }
}
