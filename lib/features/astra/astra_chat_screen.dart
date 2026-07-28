import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_tts/flutter_tts.dart';
import 'package:speech_to_text/speech_to_text.dart' as stt;
import '../../core/services/memory_service.dart';

import '../../core/services/ai_service.dart';

class AstraChatScreen extends StatefulWidget {
  const AstraChatScreen({super.key});

  @override
  State<AstraChatScreen> createState() => _AstraChatScreenState();
}

class _AstraChatScreenState extends State<AstraChatScreen> {
  //==========================
  // SERVICES
  //==========================

  final AIService ai = AIService();

  final MemoryService memory = MemoryService();

  //==========================
  // CONTROLLERS
  //==========================

  final TextEditingController controller = TextEditingController();

  final ScrollController scrollController = ScrollController();

  //==========================
  // VOICE
  //==========================

  final FlutterTts tts = FlutterTts();

  final stt.SpeechToText speech = stt.SpeechToText();

  //==========================
  // STATE
  //==========================

  bool loading = false;

  bool isListening = false;

  bool autoSpeak = true;

  //==========================
  // CHAT
  //==========================

  final List<Map<String, dynamic>> messages = [
    {
      "isUser": false,
      "text": "👋 Hello! I'm ASTRA.\nHow can I help you today?",
    },
  ];
  final List<Map<String, dynamic>> conversationHistory = [];
  @override
  void initState() {
    super.initState();

    initializeVoice();

    loadConversationMemory();
  }

  Future<void> loadConversationMemory() async {
    conversationHistory.clear();

    final history = await memory.loadMessages(limit: 20);

    conversationHistory.addAll(history);
  }

  Future<void> initializeVoice() async {
    final available = await speech.initialize();

    if (!available) {
      debugPrint("Speech recognition is not available.");
      return;
    }

    //await tts.awaitSpeakCompletion(true);

    await tts.setSpeechRate(0.62);

    await tts.setPitch(1.0);

    await tts.setVolume(1.0);

    await tts.setLanguage("en-US");
  }

  @override
  void dispose() {
    controller.dispose();

    scrollController.dispose();

    tts.stop();

    speech.stop();

    super.dispose();
  }
  //==========================
  // SPEECH TO TEXT
  //==========================

  Future<void> startListening() async {
    final available = await speech.initialize();

    if (!available) return;

    setState(() {
      isListening = true;
    });

    await speech.listen(
      localeId: null,
      listenMode: stt.ListenMode.dictation,
      partialResults: true,
      onResult: (result) {
        setState(() {
          controller.text = result.recognizedWords;
          controller.selection = TextSelection.fromPosition(
            TextPosition(offset: controller.text.length),
          );
        });
      },
    );
  }

  Future<void> stopListening() async {
    await speech.stop();

    if (!mounted) return;

    setState(() {
      isListening = false;
    });

    if (controller.text.trim().isNotEmpty) {
      await sendMessage();
    }
  }

  //==========================
  // SEND MESSAGE
  //==========================

  Future<void> sendMessage() async {
    if (controller.text.trim().isEmpty) return;

    final prompt = controller.text.trim();

    controller.clear();

    setState(() {
      loading = true;

      messages.add({"isUser": true, "text": prompt});
      conversationHistory.add({"role": "user", "text": prompt});
    });

    scrollToBottom();

    try {
      debugPrint("STEP 1");
      // await memory.saveMessage(role: "user", text: prompt);

      debugPrint("STEP 2");

      final history = List<Map<String, dynamic>>.from(conversationHistory);

      debugPrint("STEP 3");

      final uiWait = Stopwatch()..start();

      final reply = await ai.sendMessage(prompt, history: history);

      uiWait.stop();
      debugPrint("WAIT FOR AI: ${uiWait.elapsedMilliseconds} ms");

      debugPrint("STEP 4");

      //    await memory.saveMessage(role: "assistant", text: reply);

      debugPrint("Mounted = $mounted");
      if (!mounted) return;

      setState(() {
        loading = false;

        messages.add({"isUser": false, "text": reply});
        conversationHistory.add({"role": "assistant", "text": reply});
        debugPrint("Messages Count: ${messages.length}");
      });

      // Auto language for TTS
      // Auto language for TTS
      if (reply.contains(RegExp(r'[\u0980-\u09FF]'))) {
        await tts.setLanguage("bn-BD");
      } else if (reply.contains(RegExp(r'[\u0600-\u06FF]'))) {
        await tts.setLanguage("ar-SA");
      } else {
        await tts.setLanguage("en-US");
      }

      await tts.stop();

      if (autoSpeak) {
        tts.speak(reply);
      }

      scrollToBottom();
      //scrollToBottom();
    } catch (e) {
      if (!mounted) return;

      setState(() {
        loading = false;

        messages.add({"isUser": false, "text": "ERROR:\n$e"});
      });
    }
  }

  //==========================
  // SCROLL
  //==========================

  void scrollToBottom() {
    Future.delayed(const Duration(milliseconds: 250), () {
      if (!scrollController.hasClients) return;

      scrollController.animateTo(
        scrollController.position.maxScrollExtent,
        duration: const Duration(milliseconds: 300),
        curve: Curves.easeOut,
      );
    });
  }

  //==========================
  // CHAT BUBBLE
  //==========================

  Widget bubble(bool isUser, String text) {
    return Align(
      alignment: isUser ? Alignment.centerRight : Alignment.centerLeft,
      child: Column(
        crossAxisAlignment: isUser
            ? CrossAxisAlignment.end
            : CrossAxisAlignment.start,
        children: [
          Container(
            constraints: const BoxConstraints(maxWidth: 330),
            margin: const EdgeInsets.symmetric(vertical: 6),
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: isUser ? Colors.deepPurple : const Color(0xff1B2238),
              borderRadius: BorderRadius.circular(18),
            ),
            child: SelectableText(
              text,
              style: const TextStyle(color: Colors.white, fontSize: 16),
            ),
          ),
          if (!isUser)
            TextButton.icon(
              onPressed: () async {
                await Clipboard.setData(ClipboardData(text: text));

                if (!mounted) return;

                ScaffoldMessenger.of(
                  context,
                ).showSnackBar(const SnackBar(content: Text("Copied")));
              },
              icon: const Icon(Icons.copy, size: 16),
              label: const Text("Copy"),
            ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xff0B1020),

      appBar: AppBar(
        backgroundColor: const Color(0xff0B1020),
        elevation: 0,
        centerTitle: true,
        title: const Text(
          "ASTRA AI",
          style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold),
        ),
      ),

      body: Column(
        children: [
          Expanded(
            child: ListView.builder(
              controller: scrollController,
              padding: const EdgeInsets.all(20),
              itemCount: messages.length,
              itemBuilder: (_, index) {
                final msg = messages[index];

                return bubble(msg["isUser"], msg["text"]);
              },
            ),
          ),

          if (loading)
            const Padding(
              padding: EdgeInsets.symmetric(vertical: 12),
              child: Row(
                children: [
                  SizedBox(width: 20),
                  CircleAvatar(
                    radius: 16,
                    backgroundColor: Color(0xff6C4DFF),
                    child: Icon(Icons.smart_toy, color: Colors.white, size: 18),
                  ),
                  SizedBox(width: 12),
                  Text(
                    "ASTRA is thinking...",
                    style: TextStyle(
                      color: Colors.white70,
                      fontSize: 15,
                      fontStyle: FontStyle.italic,
                    ),
                  ),
                ],
              ),
            ),
          Container(
            color: const Color(0xff161B2F),
            padding: const EdgeInsets.all(15),
            child: Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: controller,
                    style: const TextStyle(color: Colors.white),
                    decoration: InputDecoration(
                      hintText: "Ask ASTRA...",
                      hintStyle: const TextStyle(color: Colors.white54),
                      filled: true,
                      fillColor: const Color(0xff0B1020),
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(18),
                        borderSide: BorderSide.none,
                      ),
                    ),
                    onSubmitted: (_) => sendMessage(),
                  ),
                ),

                const SizedBox(width: 8),

                IconButton(
                  onPressed: () {
                    if (isListening) {
                      stopListening();
                    } else {
                      startListening();
                    }
                  },
                  icon: Icon(
                    isListening ? Icons.mic : Icons.mic_none,
                    color: isListening ? Colors.red : Colors.white,
                  ),
                ),

                const SizedBox(width: 8),

                SizedBox(
                  width: 56,
                  height: 56,
                  child: ElevatedButton(
                    onPressed: sendMessage,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: Colors.deepPurple,
                      shape: const CircleBorder(),
                      padding: EdgeInsets.zero,
                    ),
                    child: const Icon(Icons.send, color: Colors.white),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
