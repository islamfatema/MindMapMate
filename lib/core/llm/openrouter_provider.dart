import 'dart:convert';

import 'package:http/http.dart' as http;

import '../config/api_keys.dart';
import 'llm_provider.dart';
import 'llm_type.dart';

class OpenRouterProvider implements LLMProvider {
  static const String _url = "https://openrouter.ai/api/v1/chat/completions";

  @override
  LLMType get type => LLMType.openRouter;

  @override
  String get name => "OpenRouter";

  @override
  Future<String> generate(List<Map<String, dynamic>> messages) async {
    final response = await http.post(
      Uri.parse(_url),
      headers: {
        "Authorization": "Bearer ${ApiKeys.openRouterApiKey}",
        "Content-Type": "application/json",
        "Accept": "application/json",
        "HTTP-Referer": "https://farunetic.ai",
        "X-Title": "FARUNETIC ASTRA",
      },
      body: jsonEncode({
        "model": "openai/gpt-4o-mini",
        "messages": messages,
        "temperature": 0.2,
        "top_p": 1,
        "max_tokens": 2000,
      }),
    );

    if (response.statusCode != 200) {
      throw Exception(
        "OpenRouter Error (${response.statusCode}): ${response.body}",
      );
    }

    final Map<String, dynamic> data = jsonDecode(response.body);

    if (data["choices"] == null ||
        data["choices"] is! List ||
        data["choices"].isEmpty) {
      throw Exception("No response returned from OpenRouter.");
    }

    return data["choices"][0]["message"]["content"].toString().trim();
  }
}
