import 'llm_type.dart';

class LLMResponse {
  final String text;

  final LLMType model;

  final Duration duration;

  const LLMResponse({
    required this.text,
    required this.model,
    required this.duration,
  });
}
