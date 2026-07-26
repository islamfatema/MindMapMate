import 'package:flutter/foundation.dart';
import 'package:flutter_tts/flutter_tts.dart';
import 'package:speech_to_text/speech_to_text.dart';

class AstraVoiceService {
  AstraVoiceService();

  final FlutterTts tts = FlutterTts();
  final SpeechToText speech = SpeechToText();

  bool _initialized = false;
  bool _isListening = false;
  bool _isSpeaking = false;

  String _language = "en-US";

  bool get isListening => _isListening;
  bool get isSpeaking => _isSpeaking;

  Future<void> init() async {
    if (_initialized) return;

    _initialized = true;

    await tts.awaitSpeakCompletion(true);

    await tts.setSpeechRate(0.45);

    await tts.setPitch(1.0);

    await tts.setVolume(1.0);

    await setLanguage("en-US");

    speech.initialize(
      onStatus: (status) {
        debugPrint("Speech Status: $status");

        _isListening = status == "listening";
      },
      onError: (error) {
        debugPrint("Speech Error: $error");

        _isListening = false;
      },
    );
  }

  Future<void> setLanguage(String languageCode) async {
    _language = languageCode;

    try {
      await tts.setLanguage(languageCode);
    } catch (_) {
      await tts.setLanguage("en-US");
    }
  }

  Future<void> useBangla() async {
    await setLanguage("bn-BD");
  }

  Future<void> useEnglish() async {
    await setLanguage("en-US");
  }

  Future<void> setFemaleVoice() async {
    try {
      final voices = await tts.getVoices;

      if (voices is List) {
        for (final voice in voices) {
          if (voice is Map &&
              voice["gender"]?.toString().toLowerCase() == "female") {
            await tts.setVoice({
              "name": voice["name"].toString(),
              "locale": voice["locale"].toString(),
            });
            return;
          }
        }
      }
    } catch (_) {}
  }

  Future<void> setMaleVoice() async {
    try {
      final voices = await tts.getVoices;

      if (voices is List) {
        for (final voice in voices) {
          if (voice is Map &&
              voice["gender"]?.toString().toLowerCase() == "male") {
            await tts.setVoice({
              "name": voice["name"].toString(),
              "locale": voice["locale"].toString(),
            });
            return;
          }
        }
      }
    } catch (_) {}
  }

  Future<void> speak(String text) async {
    if (text.trim().isEmpty) return;

    if (RegExp(r'[\u0980-\u09FF]').hasMatch(text)) {
      await useBangla();
    } else {
      await useEnglish();
    }

    _isSpeaking = true;

    await tts.stop();

    await tts.speak(text);

    _isSpeaking = false;
  }

  Future<void> stop() async {
    _isSpeaking = false;
    await tts.stop();
  }

  Future<void> startListening(Function(String text) onResult) async {
    if (_isListening) return;

    final available = await speech.initialize();

    if (!available) return;

    _isListening = true;

    await speech.listen(
      listenMode: ListenMode.confirmation,
      localeId: _language,
      partialResults: true,
      cancelOnError: true,
      onResult: (result) {
        if (result.recognizedWords.isNotEmpty) {
          onResult(result.recognizedWords);
        }

        if (result.finalResult) {
          _isListening = false;
        }
      },
    );
  }

  Future<void> stopListening() async {
    _isListening = false;
    await speech.stop();
  }

  Future<void> toggleVoiceGender(bool female) async {
    if (female) {
      await setFemaleVoice();
    } else {
      await setMaleVoice();
    }
  }

  Future<void> setSpeechRate(double value) async {
    await tts.setSpeechRate(value);
  }

  Future<void> setPitch(double value) async {
    await tts.setPitch(value);
  }

  Future<void> setVolume(double value) async {
    await tts.setVolume(value);
  }
}
