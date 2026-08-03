import 'intent_type.dart';

class IntentResult {
  final IntentType type;
  final String originalPrompt;
  final Map<String, dynamic> entities;

  const IntentResult({
    required this.type,
    required this.originalPrompt,
    this.entities = const {},
  });
}
