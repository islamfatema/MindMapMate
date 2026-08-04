import 'image_provider.dart';
import 'openai_image_provider.dart';
import 'flux_image_provider.dart';
import 'gemini_image_provider.dart';
import 'stability_image_provider.dart';

class ProviderManager {
  ProviderManager._();

  static final ProviderManager instance = ProviderManager._();

  final ImageProvider openAI = OpenAIImageProvider();

  final ImageProvider flux = FluxImageProvider();

  final ImageProvider gemini = GeminiImageProvider();

  final ImageProvider stability = StabilityImageProvider();

  /// Default provider
  ImageProvider get imageProvider => openAI;
}
