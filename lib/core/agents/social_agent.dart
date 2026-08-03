import 'agent.dart';
import 'agent_type.dart';

class SocialAgent implements Agent {
  @override
  AgentType get type => AgentType.social;

  @override
  String get name => "Social Agent";

  @override
  Future<String> execute(Map<String, dynamic> context) async {
    return "Social Agent Ready";
  }
}
