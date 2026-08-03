import 'agent.dart';
import 'agent_type.dart';

class CommunicationAgent implements Agent {
  @override
  AgentType get type => AgentType.communication;

  @override
  String get name => "Communication Agent";

  @override
  Future<String> execute(Map<String, dynamic> context) async {
    return "Communication Agent Ready";
  }
}
