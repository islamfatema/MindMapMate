import 'dart:async';
import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;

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
              "include_answer": false,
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

      final Map<String, dynamic> data =
          jsonDecode(response.body) as Map<String, dynamic>;

      final results = data["results"];

      if (results is List && results.isNotEmpty) {
        final buffer = StringBuffer();

        for (final item in results.take(3)) {
          if (item is Map<String, dynamic>) {
            buffer.writeln(item["title"] ?? "");
            buffer.writeln(item["content"] ?? "");
            buffer.writeln();
          }
        }

        return buffer.toString().trim();
      }

      return "";
    } on TimeoutException {
      debugPrint("Search timeout");
      return "";
    } catch (e) {
      debugPrint("Search Error: $e");
      return "";
    }
  }
}
