import 'dart:convert';
import 'package:http/http.dart' as http;
import '../config/api_keys.dart';

class ImageAIService {
  static const String apiKey = ApiKeys.openRouterApiKey;

  Future<String?> generateImage(String prompt) async {
    try {
      final response = await http.post(
        Uri.parse("https://api.openai.com/v1/images/generations"),
        headers: {
          "Authorization": "Bearer $apiKey",
          "Content-Type": "application/json",
        },
        body: jsonEncode({
          "model": "gpt-image-1",
          "prompt": prompt,
          "size": "1024x1024",
        }),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);

        if (data["data"] != null && data["data"].isNotEmpty) {
          return data["data"][0]["url"];
        }
      }

      return null;
    } catch (e) {
      return null;
    }
  }
}
