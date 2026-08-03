import 'llm_type.dart';

abstract class LLMProvider {
  LLMType get type;

  String get name;

  Future<String> generate(List<Map<String, dynamic>> messages);
}
