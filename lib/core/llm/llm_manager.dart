import 'llm_provider.dart';
import 'llm_type.dart';

class LLMManager {
  LLMManager();

  final Map<LLMType, LLMProvider> _providers = {};

  void register(LLMProvider provider) {
    _providers[provider.type] = provider;
  }

  LLMProvider? getProvider(LLMType type) {
    return _providers[type];
  }

  bool hasProvider(LLMType type) {
    return _providers.containsKey(type);
  }

  List<LLMType> availableModels() {
    return _providers.keys.toList();
  }
}
