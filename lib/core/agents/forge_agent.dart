import 'agent.dart';
import 'agent_type.dart';

class ForgeAgent implements Agent {
  @override
  AgentType get type => AgentType.forge;

  @override
  String get name => "FORGE";

  @override
  Future<String> execute(Map<String, dynamic> context) async {
    return "FORGE Ready";
  }
}
