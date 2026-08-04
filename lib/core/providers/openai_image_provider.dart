import 'dart:convert';
import 'dart:io';
import 'package:http/http.dart' as http;

import '../services/image_ai_service.dart';
import 'image_provider.dart';

class OpenAIImageProvider implements ImageProvider {
  static const String _baseUrl = "http://127.0.0.1:8000";

  @override
  Future<ImageGenerationResult> generateImage(
    ImageGenerationRequest request,
  ) async {
    try {
      final response = await http.post(
        Uri.parse("$_baseUrl/api/v1/image/generate"),
        headers: {"Content-Type": "application/json"},
        body: jsonEncode({"prompt": request.prompt}),
      );

      if (response.statusCode != 200) {
        return ImageGenerationResult(
          success: false,
          error: "Server Error: ${response.statusCode}",
        );
      }

      final data = jsonDecode(response.body);

      return ImageGenerationResult(
        success: data["success"] ?? false,
        imageBase64: data["image_base64"],
      );
    } catch (e) {
      return ImageGenerationResult(success: false, error: e.toString());
    }
  }

  @override
  Future<ImageGenerationResult> editImage({
    required String imagePath,
    required String prompt,
  }) async {
    try {
      final request = http.MultipartRequest(
        "POST",
        Uri.parse("$_baseUrl/api/v1/image/edit"),
      );

      request.fields["prompt"] = prompt;

      request.files.add(await http.MultipartFile.fromPath("image", imagePath));

      final streamedResponse = await request.send();

      final response = await http.Response.fromStream(streamedResponse);

      if (response.statusCode != 200) {
        return ImageGenerationResult(
          success: false,
          error: "Server Error: ${response.statusCode}",
        );
      }

      final data = jsonDecode(response.body);

      return ImageGenerationResult(
        success: data["success"] ?? false,
        imageBase64: data["image_base64"],
        error: data["error"],
      );
    } catch (e) {
      return ImageGenerationResult(success: false, error: e.toString());
    }
  }

  @override
  Future<ImageGenerationResult> removeBackground(String imagePath) async {
    return const ImageGenerationResult(
      success: false,
      error: "Not implemented yet.",
    );
  }

  @override
  Future<ImageGenerationResult> upscale(String imagePath) async {
    return const ImageGenerationResult(
      success: false,
      error: "Not implemented yet.",
    );
  }
}
