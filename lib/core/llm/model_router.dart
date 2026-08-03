import 'llm_type.dart';
import 'model_capability.dart';

class ModelRouter {
  const ModelRouter();

  LLMType choose(ModelCapability capability) {
    switch (capability) {
      case ModelCapability.coding:
        return LLMType.claude;

      case ModelCapability.reasoning:
        return LLMType.claude;

      case ModelCapability.research:
        return LLMType.gemini;

      case ModelCapability.image:
        return LLMType.openAI;

      default:
        return LLMType.openAI;
    }
  }
}
