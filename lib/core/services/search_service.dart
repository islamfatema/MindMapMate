import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:flutter/foundation.dart';
import '../config/api_keys.dart';

class SearchService {
  static const String _url = "https://api.tavily.com/search";

  Future<String> search(String query) async {
    try {
      debugPrint("Searching: $query");

      final searchTimer = Stopwatch()..start();

      final response = await http
          .post(
            Uri.parse(_url),
            headers: {"Content-Type": "application/json"},
            body: jsonEncode({
              "api_key": ApiKeys.tavilyApiKey,
              "query": query,
              "search_depth": "basic",
              "topic": "general",
              "max_results": 3,
              "include_answer": true,
            }),
          )
          .timeout(const Duration(seconds: 5));

      searchTimer.stop();
      debugPrint("WEB SEARCH TIME: ${searchTimer.elapsedMilliseconds} ms");

      if (response.statusCode != 200) {
        debugPrint("Tavily Status: ${response.statusCode}");
        debugPrint("Tavily Body: ${response.body}");
        return "";
      }

      final data = jsonDecode(response.body);

      if (data["answer"] != null &&
          data["answer"].toString().trim().isNotEmpty) {
        return data["answer"];
      }

      return "";
    } catch (e) {
      debugPrint("Search Error: $e");
      return "";
    }
  }
}
