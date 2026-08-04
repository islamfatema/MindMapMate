import '../services/image_ai_service.dart';
import 'image_provider.dart';

class StabilityImageProvider implements ImageProvider {
  @override
  Future<ImageGenerationResult> generateImage(
    ImageGenerationRequest request,
  ) async {
    return const ImageGenerationResult(
      success: false,
      error: 'Stability provider not implemented yet.',
    );
  }

  @override
  Future<ImageGenerationResult> editImage({
    required String imagePath,
    required String prompt,
  }) async {
    return const ImageGenerationResult(
      success: false,
      error: 'Stability edit not implemented yet.',
    );
  }

  @override
  Future<ImageGenerationResult> removeBackground(String imagePath) async {
    return const ImageGenerationResult(
      success: false,
      error: 'Not implemented.',
    );
  }

  @override
  Future<ImageGenerationResult> upscale(String imagePath) async {
    return const ImageGenerationResult(
      success: false,
      error: 'Not implemented.',
    );
  }
}
