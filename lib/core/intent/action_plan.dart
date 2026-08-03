import 'action_type.dart';

class ActionPlan {
  final ActionType action;
  final String agent;
  final String tool;
  final Map<String, dynamic> entities;

  const ActionPlan({
    required this.action,
    required this.agent,
    required this.tool,
    this.entities = const {},
  });
}
