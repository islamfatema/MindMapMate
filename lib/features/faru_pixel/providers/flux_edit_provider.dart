import '../models/image_edit_request.dart';
import '../models/image_edit_result.dart';
import 'image_edit_provider.dart';

class FluxEditProvider implements ImageEditProvider {
  @override
  Future<ImageEditResult> editImage(ImageEditRequest request) async {
    final prompt = _buildPrompt(request);

    print(prompt);

    return const ImageEditResult(
      success: false,
      error: "Not connected to backend yet.",
    );
  }

  String _buildPrompt(ImageEditRequest request) {
    final buffer = StringBuffer();

    buffer.writeln("You are a professional AI photo editor.");

    if (request.preserveIdentity) {
      buffer.writeln("Preserve the exact same person's identity.");

      buffer.writeln("Do not change facial structure.");

      buffer.writeln("Do not change eyes.");

      buffer.writeln("Do not change nose.");

      buffer.writeln("Do not change lips.");

      buffer.writeln("Do not change jawline.");

      buffer.writeln("Do not change face shape.");
    }

    if (request.preservePose) {
      buffer.writeln("Keep the same pose.");
    }

    if (request.preserveLighting) {
      buffer.writeln("Keep the same lighting.");
    }

    if (request.preserveExpression) {
      buffer.writeln("Keep the same facial expression.");
    }

    if (request.preserveSkinTone) {
      buffer.writeln("Keep the same skin tone.");
    }

    buffer.writeln();

    buffer.writeln(request.prompt);

    return buffer.toString();
  }
}
