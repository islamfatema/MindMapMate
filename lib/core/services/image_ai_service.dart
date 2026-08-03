import 'dart:io';
import '../providers/openai_image_provider.dart';
import '../providers/image_provider.dart';

class ImageGenerationRequest {
  final String prompt;
  final String? negativePrompt;
  final File? referenceImage;
  final double strength;
  final String aspectRatio;

  const ImageGenerationRequest({
    required this.prompt,
    this.negativePrompt,
    this.referenceImage,
    this.strength = 0.8,
    this.aspectRatio = "1:1",
  });
}

class ImageGenerationResult {
  final bool success;
  final String? imageBase64;
  final String? error;

  const ImageGenerationResult({
    required this.success,
    this.imageBase64,
    this.error,
  });
}

class ImageAIService {
  final ImageProvider _provider = OpenAIImageProvider();
  Future<ImageGenerationResult> generateImage(
    ImageGenerationRequest request,
  ) async {
    return _provider.generateImage(request);
  }

  Future<ImageGenerationResult> editImage({
    required File image,
    required String prompt,
  }) async {
    return const ImageGenerationResult(
      success: false,
      error: "Image editing not connected yet.",
    );
  }

  Future<ImageGenerationResult> removeBackground(File image) async {
    return const ImageGenerationResult(
      success: false,
      error: "Background removal not connected yet.",
    );
  }

  Future<ImageGenerationResult> upscale(File image) async {
    return const ImageGenerationResult(
      success: false,
      error: "Upscale not connected yet.",
    );
  }
}
