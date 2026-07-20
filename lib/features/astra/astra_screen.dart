import 'package:flutter/material.dart';

import 'astra_voice_service.dart';

class AstraScreen extends StatefulWidget {
  const AstraScreen({super.key});

  @override
  State<AstraScreen> createState() => _AstraScreenState();
}

class _AstraScreenState extends State<AstraScreen> {
  final AstraVoiceService voice = AstraVoiceService();

  String speech = "Tap the microphone to talk with ASTRA";

  @override
  void initState() {
    super.initState();
    voice.init();

    Future.delayed(const Duration(milliseconds: 600), () {
      voice.speak("Hello. I am ASTRA. How can I help you?");
    });
  }

  @override
  void dispose() {
    voice.stop();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xff090B16),

      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        title: const Text("ASTRA AI"),
      ),

      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Container(
                width: 180,
                height: 180,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  gradient: const LinearGradient(
                    colors: [Color(0xff8B5CF6), Color(0xff2563EB)],
                  ),
                  boxShadow: [
                    BoxShadow(
                      color: Colors.deepPurple.withValues(alpha: .45),
                      blurRadius: 40,
                      spreadRadius: 6,
                    ),
                  ],
                ),
                child: const Icon(
                  Icons.auto_awesome,
                  color: Colors.white,
                  size: 90,
                ),
              ),

              const SizedBox(height: 40),

              Text(
                speech,
                textAlign: TextAlign.center,
                style: const TextStyle(color: Colors.white, fontSize: 18),
              ),

              const SizedBox(height: 50),

              FloatingActionButton.extended(
                backgroundColor: const Color(0xff8B5CF6),
                icon: const Icon(Icons.mic),
                label: const Text("Talk"),
                onPressed: () async {
                  await voice.startListening((text) {
                    setState(() {
                      speech = text;
                    });

                    voice.speak("You said $text");
                  });
                },
              ),
            ],
          ),
        ),
      ),
    );
  }
}
