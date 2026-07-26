import 'dart:async';
import 'dart:convert';

import 'package:http/http.dart' as http;

import '../config/api_keys.dart';
import 'prompt_service.dart';

class AIService {
  AIService();

  static const String _url = "https://openrouter.ai/api/v1/chat/completions";

  Future<String> sendMessage(
    String prompt, {
    List<Map<String, dynamic>> history = const [],
  }) async {
    try {
      final List<Map<String, dynamic>> messages = [];

      // System Prompt
      messages.add({"role": "system", "content": PromptService.systemPrompt});

      // Conversation History
      for (final item in history) {
        messages.add({"role": item["role"], "content": item["text"]});
      }

      // Current User Message
      messages.add({"role": "user", "content": prompt});

      final response = await http
          .post(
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
              "frequency_penalty": 0,
              "presence_penalty": 0,
              "max_tokens": 2000,
            }),
          )
          .timeout(const Duration(seconds: 30));

      if (response.statusCode != 200) {
        return "❌ API Error (${response.statusCode})\n${response.body}";
      }

      final Map<String, dynamic> data = jsonDecode(response.body);

      if (data["choices"] == null ||
          data["choices"] is! List ||
          data["choices"].isEmpty) {
        return "Sorry, I couldn't generate a response.";
      }

      final reply = data["choices"][0]["message"]["content"]?.toString().trim();

      if (reply == null || reply.isEmpty) {
        return "Sorry, I couldn't generate a response.";
      }

      return reply;
    } on TimeoutException {
      return "The request timed out. Please check your internet connection and try again.";
    } catch (e) {
      return "Unexpected Error:\n$e";
    }
  }
}
