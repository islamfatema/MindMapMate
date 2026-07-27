import 'agent_type.dart';

abstract class Agent {
  AgentType get type;

  String get name;

  Future<String> execute(
    String prompt, {
    List<Map<String, dynamic>> history = const [],
  });
}
