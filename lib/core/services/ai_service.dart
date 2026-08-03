import 'dart:async';
import 'dart:convert';
import 'search_service.dart';
import 'package:http/http.dart' as http;
import 'package:flutter/foundation.dart';
import '../config/api_keys.dart';
import 'prompt_service.dart';
import 'user_memory_service.dart';
import '../intent/intent_detector.dart';
import '../intent/planner.dart';
import '../intent/execution_engine.dart';
import '../agents/agent_manager.dart';

class AIService {
  AIService();
  final IntentDetector intentDetector = const IntentDetector();

  final Planner planner = const Planner();

  final ExecutionEngine executionEngine = const ExecutionEngine();

  final AgentManager agentManager = AgentManager();
  final SearchService search = SearchService();
  final UserMemoryService userMemory = UserMemoryService();
  Future<String> buildMemoryContext() async {
    final memories = <String, String>{};

    if (memories.isEmpty) {
      return "";
    }

    final buffer = StringBuffer();

    buffer.writeln("USER MEMORY:");

    memories.forEach((key, value) {
      buffer.writeln("- $value");
    });

    return buffer.toString();
  }

  static const String _url = "https://openrouter.ai/api/v1/chat/completions";

  Future<String> sendMessage(
    String prompt, {
    List<Map<String, dynamic>> history = const [],
  }) async {
    final totalTimer = Stopwatch()..start();
    debugPrint("AI STEP 1");
    final intent = intentDetector.detect(prompt);

    debugPrint("Intent: ${intent.type}");

    debugPrint("Entities: ${intent.entities}");

    final plan = planner.createPlan(intent);

    debugPrint("Agent: ${plan.agent}");

    debugPrint("Tool: ${plan.tool}");

    final execution = await executionEngine.execute(plan);

    debugPrint("Execution: $execution");
    try {
      final List<Map<String, dynamic>> messages = [];

      // System Prompt
      messages.add({"role": "system", "content": PromptService.systemPrompt});
      final memoryContext = await buildMemoryContext();

      if (memoryContext.isNotEmpty) {
        messages.add({"role": "system", "content": memoryContext});
      }
      // Conversation History
      for (final item in history) {
        messages.add({"role": item["role"], "content": item["text"]});
      }
      // ==========================
      // Live Web Search
      // ==========================
      bool shouldUseWebSearch(String prompt) {
        final text = prompt.toLowerCase();

        const keywords = [
          "today",
          "latest",
          "news",
          "weather",
          "president",
          "price",
          "stock",
          "currency",
          "exchange",
          "score",
          "election",
          "breaking",
          "live",
        ];

        return keywords.any(text.contains);
      }

      String webResult = "";

      if (shouldUseWebSearch(prompt)) {
        final searchTimer = Stopwatch()..start();

        webResult = await search.search(prompt);

        searchTimer.stop();
        debugPrint("WEB SEARCH TIME: ${searchTimer.elapsedMilliseconds} ms");
      }
      if (webResult.isNotEmpty) {
        messages.add({
          "role": "system",
          "content":
              """
You have access to LIVE WEB SEARCH RESULTS.

LIVE WEB SEARCH:

$webResult

Rules:

- If the web search contains the answer, ALWAYS use it.
- Treat the web search as the most recent source of truth.
- Do NOT ignore the search result.
- Do NOT answer from outdated internal knowledge when live search provides newer information.
- If the search result is insufficient, then use your own knowledge and clearly state that.
""",
        });
      }

      final lowerPrompt = prompt.toLowerCase();

      if (lowerPrompt.startsWith("remember ")) {
        final memory = prompt.substring(9).trim();

        await userMemory.saveMemory(
          key: DateTime.now().millisecondsSinceEpoch.toString(),
          value: memory,
        );

        return "✅ I'll remember that.";
      }
      // Current User Message
      messages.add({"role": "user", "content": prompt});

      final stopwatch = Stopwatch()..start();
      final networkTimer = Stopwatch()..start();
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
      networkTimer.stop();
      debugPrint("NETWORK ONLY: ${networkTimer.elapsedMilliseconds} ms");
      if (response.statusCode != 200) {
        return "❌ API Error (${response.statusCode})\n${response.body}";
      }
      stopwatch.stop();
      debugPrint("OpenRouter Time: ${stopwatch.elapsedMilliseconds} ms");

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
      debugPrint("AI Reply: $reply");

      totalTimer.stop();
      debugPrint("TOTAL AI TIME: ${totalTimer.elapsedMilliseconds} ms");

      return reply;
    } on TimeoutException {
      return "The request timed out. Please check your internet connection and try again.";
    } catch (e) {
      return "Unexpected Error:\n$e";
    }
  }
}
