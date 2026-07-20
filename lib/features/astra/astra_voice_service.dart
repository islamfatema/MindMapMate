import 'package:flutter_tts/flutter_tts.dart';
import 'package:speech_to_text/speech_to_text.dart';

class AstraVoiceService {
  final FlutterTts tts = FlutterTts();
  final SpeechToText speech = SpeechToText();

  Future<void> init() async {
    await tts.setLanguage("en-US");
    await tts.setPitch(1.0);
    await tts.setSpeechRate(0.45);
  }

  Future<void> speak(String text) async {
    await tts.stop();
    await tts.speak(text);
  }

  Future<void> stop() async {
    await tts.stop();
  }

  Future<void> startListening(Function(String text) onResult) async {
    bool available = await speech.initialize();

    if (!available) return;

    speech.listen(
      onResult: (result) {
        onResult(result.recognizedWords);
      },
    );
  }

  Future<void> stopListening() async {
    await speech.stop();
  }
}
