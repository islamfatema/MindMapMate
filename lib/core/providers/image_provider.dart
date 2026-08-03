import '../services/image_ai_service.dart';

abstract class ImageProvider {
  Future<ImageGenerationResult> generateImage(ImageGenerationRequest request);

  Future<ImageGenerationResult> editImage({
    required String imagePath,
    required String prompt,
  });

  Future<ImageGenerationResult> removeBackground(String imagePath);

  Future<ImageGenerationResult> upscale(String imagePath);
}
