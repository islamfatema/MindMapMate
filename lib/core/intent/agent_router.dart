import 'action_plan.dart';

class AgentRouter {
  const AgentRouter();

  String route(ActionPlan plan) {
    return plan.agent;
  }
}
