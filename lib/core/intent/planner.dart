import 'action_plan.dart';
import 'action_type.dart';
import 'intent_result.dart';
import 'intent_type.dart';

class Planner {
  const Planner();

  ActionPlan createPlan(IntentResult intent) {
    switch (intent.type) {
      case IntentType.phoneCall:
        return ActionPlan(
          action: ActionType.phoneCall,
          agent: "CommunicationAgent",
          tool: "Phone",
          entities: intent.entities,
        );

      case IntentType.email:
        return ActionPlan(
          action: ActionType.sendEmail,
          agent: "EmailAgent",
          tool: "Gmail",
          entities: intent.entities,
        );

      case IntentType.socialPost:
        return ActionPlan(
          action: ActionType.socialPost,
          agent: "SocialAgent",
          tool: "SocialPlatform",
          entities: intent.entities,
        );

      case IntentType.buildApp:
        return ActionPlan(
          action: ActionType.buildApp,
          agent: "ForgeAgent",
          tool: "Flutter",
          entities: intent.entities,
        );

      case IntentType.image:
        return ActionPlan(
          action: ActionType.generateImage,
          agent: "CreativeAgent",
          tool: "ImageGenerator",
          entities: intent.entities,
        );

      case IntentType.search:
        return ActionPlan(
          action: ActionType.search,
          agent: "SearchAgent",
          tool: "Web",
          entities: intent.entities,
        );

      default:
        return ActionPlan(
          action: ActionType.none,
          agent: "ChatAgent",
          tool: "LLM",
          entities: intent.entities,
        );
    }
  }
}
